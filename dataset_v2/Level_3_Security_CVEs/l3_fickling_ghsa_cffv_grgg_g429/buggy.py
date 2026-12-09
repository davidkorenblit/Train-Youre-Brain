        "MultiDatasetBatchSamplers": ENUM_MSG,
        "SentenceTransformerTrainingArguments": TRANSFORMERS_TRAININGARGS_MSG,
    },
    "axolotl.core.trainer_builder": {"AxolotlTrainingArguments": TRANSFORMERS_TRAININGARGS_MSG},
    "pyannote.audio.core.task": {
        "Specifications": SIMPLE_CLASS_MSG,
        "Problem": ENUM_MSG,
        "Resolution": ENUM_MSG,
    },
}


class MLAllowlist(Analysis):
    def __init__(self):
        super().__init__()
        self.allowlist = ML_ALLOWLIST

    def analyze(self, context: AnalysisContext) -> Iterator[AnalysisResult]:
        for node in context.pickled.properties.imports:
            shortened, already_reported = context.shorten_code(node)
            if already_reported:
                continue

            if isinstance(node, ast.ImportFrom):
                # from module import x
                if node.module not in self.allowlist:
                    yield AnalysisResult(
                        Severity.LIKELY_UNSAFE,
                        f"`{shortened}` imports a Python module outside of "
                        "the standard library that is not whitelisted; "
                        "this could execute arbitrary code and is "
                        "inherently unsafe",
                        "MLAllowlist",
                        trigger=shortened,
                    )
                else:
                    for n in node.names:
                        if n.name not in self.allowlist[node.module]:
                            yield AnalysisResult(
                                Severity.LIKELY_UNSAFE,
                                f"`{shortened}` imports the non-standard `{n.name}` that is not whitelisted as safe; "
                                "this could execute arbitrary code and is "
                                "inherently unsafe",
                                "MLAllowlist",
                                trigger=shortened,
                            )
            else:
                # ast.Import: import x, y, z
                for alias in node.names:
                    if alias.name not in self.allowlist:
                        yield AnalysisResult(
                            Severity.LIKELY_UNSAFE,
                            f"`{shortened}` imports a Python module outside of "
                            "the standard library that is not whitelisted; "
                            "this could execute arbitrary code and is "
                            "inherently unsafe",
                            "MLAllowlist",
                            trigger=shortened,
                        )


class FicklingMLUnpickler(pickle.Unpickler):
    def __init__(self, *args, also_allow: list[str] | None = None, **kwargs):
        self.allowlist = dict(ML_ALLOWLIST)
        super().__init__(*args, **kwargs)
        # Add additional allowed imports
        if also_allow:
            for allowed_import in also_allow:
                module, name = allowed_import.rsplit(".", 1)
