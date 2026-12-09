            manylinux2014 [90] over manylinux1 [70])
            Only CPython (cp) and generic Python (py) interpreters are considered.

        """
        if file.get("is_wheel", False) is False:
            return (int(1e10), int(1e10))

        best_score: tuple[int, int] = (0, 0)

        for tag in file.get("tags", []):
            # Calculate Python score
            interpreter_name, py_version = parse_interpreter(tag.interpreter)
            if interpreter_name not in ("cp", "py") or not py_version:
                continue

            version_obj = packaging.version.Version(py_version)
            py_score = version_obj.major * 100 + version_obj.minor

            # Calculate platform score
            platform = tag.platform
            platform_score = 0
            match = re.search(r"[a-z]+_(\d+)_(\d+)", platform)
            if match:
                # this provides a minimum platform_score of 100 (glibc 1.0 = 100+0 = 100)
                platform_score = int(match.group(1)) * 100 + int(match.group(2))
            elif "manylinux2014" in platform:
                platform_score = 90
            elif "manylinux2010" in platform:
                platform_score = 80
            elif "manylinux1" in platform:
                platform_score = 70

            # Keep the lexicographically maximum tuple (highest py_score, then highest platform_score)
            current_score = (py_score, platform_score)
            best_score = max(best_score, current_score)

        return best_score

    def _process_file(
        self,
        requirement: packaging.requirements.Requirement,
        fileinfo: dict,
    ) -> dict[str, dict[str, packaging.requirements.Requirement]] | None:
        if not is_safe_filename(fileinfo["filename"]):
            msg = "Unsafe filename {}, refusing to process it".format(
                fileinfo["filename"],
            )
            raise ValueError(msg)

        pkgdir = os.path.realpath(os.path.join(self.index_path, requirement.name))
        filepath = os.path.join(pkgdir, fileinfo["filename"])

        # verify the resolved path stays within the package's directory
        if os.path.commonpath((pkgdir, os.path.realpath(filepath))) != pkgdir:
            msg = f"Unsafe file path {filepath}, refusing to process it"
            raise ValueError(msg)

        hashalg = (
            PREFERRED_HASH_ALG
            if PREFERRED_HASH_ALG in fileinfo["hashes"]
            else next(iter(fileinfo["hashes"]))
        )

        self._download_file(fileinfo, filepath, hashalg)

        md = self._extract_metadata(filepath)

        deps = md.dependencies(requirement.extras, self.envs.values())
        if deps is None:
            return None

        depdict = {}
        for dep in deps:
            dep.name = packaging.utils.canonicalize_name(dep.name)
            # keep the index of the dictionary for the full requirement string to pull in potentially
            # duplicate requirements like "mylibrary<2,>=1" and "mylibrary>=2,<3" that may come from different
            # top-level requirements
            dep_index = str(dep)
            depdict[dep_index] = {
                "requirement": dep,
                "required_by": requirement,
            }
        return depdict

    def _download_file(
        self,
        fileinfo: dict,
        target: str,
        hashalg: str,
    ) -> bool:
        scheme = urllib.parse.urlparse(fileinfo["url"]).scheme
        if scheme not in ("http", "https"):
            msg = "Refusing to download {}, unexpected URL scheme {!r}".format(
                fileinfo["url"],
                scheme,
            )
            raise ValueError(msg)

        exphash = fileinfo["hashes"][hashalg]

        os.makedirs(os.path.dirname(target), exist_ok=True)

        # if target already exists, verify its hash and only download if
        # there's a mismatch
        if os.path.exists(target):
            truehash = self._hash_file(target, hashalg)
            if truehash == exphash:
                touch_file(target, fileinfo)
                return True

        print("\t{}...".format(fileinfo["url"]), end=" ")
        with urllib.request.urlopen(  # noqa: S310
            fileinfo["url"],
            timeout=URLOPEN_TIMEOUT,
        ) as inp, open(target, "wb") as out:
            out.write(inp.read())
        print("done")

        truehash = self._hash_file(target, hashalg)
        if truehash != exphash:
            os.remove(target)
            msg = "Digest mismatch for {}. Deleting file {}.".format(
                fileinfo["filename"],
                target,
            )
            raise ValueError(msg)

        touch_file(target, fileinfo)
        return True

    def _hash_file(self, filepath: str, hashalg: str) -> str:
        contents = None
        with open(filepath, "rb") as fh:
            # verify downloaded file has same hash
            contents = fh.read()

        truehash = hashlib.new(hashalg)
        truehash.update(contents)

        with open(f"{filepath}.hash", "w") as out:
            out.write(f"{hashalg}={truehash.hexdigest()}")
