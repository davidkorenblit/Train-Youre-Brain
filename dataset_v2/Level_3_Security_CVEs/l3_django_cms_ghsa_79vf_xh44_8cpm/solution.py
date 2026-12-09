        - plugin_order (array, optional)
        - move_a_copy (Boolean, optional) (anything supplied here except a case-
                                        insensitive "false" is True)
        NOTE: If move_a_copy is set, the plugin_order should contain an item
              '__COPY__' with the desired destination of the copied plugin.
        """
        # plugin_id and placeholder_id are required, so, if nothing is supplied,
        # an ValueError exception will be raised by get_int().
        try:
            plugin_id = get_int(request.POST.get('plugin_id'))
        except TypeError:
            raise RuntimeError("'plugin_id' is a required parameter.")

        plugin = self._get_plugin_from_id(plugin_id)

        if request.POST.get('placeholder_id'):
            placeholder_id = get_int(request.POST.get('placeholder_id'))
            placeholder = Placeholder.objects.get(pk=placeholder_id)
            assert plugin.placeholder_id != placeholder_id
        else:
            placeholder = None

        # The rest are optional
        target_position = int(request.POST.get('target_position', "0"))
        parent_id = get_int(request.POST.get('plugin_parent', ""), None)
        target_language = request.POST['target_language']
        move_a_copy = request.POST.get('move_a_copy')
        move_a_copy = (
            move_a_copy and move_a_copy != "0" and move_a_copy.lower() != "false"
        )
        clipboard = get_toolbar_from_request(request).clipboard
        # Both may be None, which must not be read as "moving to the clipboard".
        move_to_clipboard = clipboard is not None and placeholder == clipboard
        source_placeholder = plugin.placeholder

        if placeholder and placeholder != source_placeholder:
            if not move_to_clipboard:
                # The whole subtree moves with the plugin, so every descendant must
                # also be allowed in the target slot, not just the moved plugin itself.
                moved_types = [plugin.plugin_type, *plugin.get_descendants().values_list("plugin_type", flat=True)]
                disallowed = get_plugin_disallowed_in_slot(moved_types, placeholder.slot)
                if disallowed:
                    return HttpResponseBadRequest(
                        f"Plugin {disallowed} is not allowed in placeholder '{placeholder.slot}'."
                    )
            try:
                template = self.get_placeholder_template(request, placeholder)
                has_reached_plugin_limit(placeholder, plugin.plugin_type,
                                         target_language, template=template)
            except PluginLimitReached as er:
                return HttpResponseBadRequest(er)

        if parent_id and plugin.parent_id != parent_id:
            target_pl = placeholder or plugin.placeholder

            # The new parent must live in the placeholder (and language) the
            # plugin ends up in. This holds for pastes and cuts just as much as
            # for moves: ``plugin_parent`` is client supplied, so an unscoped
            # lookup would let a user name a plugin in a placeholder they have
            # no permission for. That both parents the new plugin outside its
            # own placeholder and returns the foreign parent's rendered subtree
            # in the response.
            target_parent = get_object_or_404(
                CMSPlugin,
                pk=parent_id,
                language=target_language,
                placeholder=target_pl,
            )
        elif parent_id and placeholder is None:
            # ``plugin_parent`` names the plugin's current parent. Keeping it
            # only makes sense while the plugin stays in its placeholder; the
            # parent does not travel to another one.
            target_parent = plugin.parent
        else:
            target_parent = None

        # Reparenting an existing plugin under itself or one of its own
        # descendants would create a cycle in the plugin tree. The recursive
        # descendant/ancestor queries would then loop indefinitely, stalling
        # request handling (denial of service). Reject such moves.
        # (Copies and cut-to-clipboard create new plugins, so they are safe.)
        if (
            target_parent
            and not move_a_copy
            and not move_to_clipboard
            and (
                target_parent.pk == plugin.pk
                or target_parent.pk in plugin._get_descendants_ids()
            )
        ):
            return HttpResponseBadRequest(
                "A plugin cannot be moved inside itself or one of its descendants."
            )

        old_parent = None
        fetch_tree = True

        if move_a_copy and plugin.plugin_type == "PlaceholderPlugin":
            fetch_tree = False
            new_plugin = None
            new_plugins = self._paste_placeholder(
                request,
                plugin=plugin,
                target_language=target_language,
                target_placeholder=placeholder,
                target_position=target_position,
            )
        elif move_a_copy:
            new_plugin = self._paste_plugin(
                request,
                plugin=plugin,
                target_parent=target_parent,
                target_language=target_language,
                target_placeholder=placeholder,
                target_position=target_position,
            )
        elif move_to_clipboard:
            old_parent = plugin.parent  # Previous parent needs content update, too
            new_plugin = self._cut_plugin(
                request,
                plugin=plugin,
                target_language=target_language,
                target_placeholder=placeholder,
