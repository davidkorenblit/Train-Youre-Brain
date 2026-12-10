    max_stack_depth: int = 10_000
    max_memo_size: int = 100_000
    max_get_ratio: int = 50  # Maximum GETs per PUT threshold

    def __post_init__(self) -> None:
        for field_name in ("max_opcodes", "max_stack_depth", "max_memo_size", "max_get_ratio"):
            value = getattr(self, field_name)
            if value < 1:
                raise ValueError(f"{field_name} must be positive, got {value}")


# Default limits instance (frozen, so safe as a global singleton)
DEFAULT_INTERPRETER_LIMITS = InterpreterLimits()


OpcodeSequence = MutableSequence["Opcode"]
GenericSequence = Sequence[T]
make_constant = ast.Constant

BUILTIN_STDLIB_MODULE_NAMES: frozenset[str] = sys.stdlib_module_names

OPCODES_BY_NAME: dict[str, type[Opcode]] = {}
OPCODE_INFO_BY_NAME: dict[str, OpcodeInfo] = {opcode.name: opcode for opcode in opcodes}

UNSAFE_IMPORTS: frozenset[str] = frozenset(
    [
        # Builtins - can execute arbitrary code
        "__builtin__",
        "__builtins__",
        "builtins",
        # System/process execution
        "os",
        "posix",
        "nt",
        "subprocess",
        "sys",
        "pty",
        "commands",  # Legacy Python 2 module
        "multiprocessing",
        "_posixsubprocess",
        # Code execution/compilation
        "code",
        "codeop",
        "runpy",
        "marshal",
        "types",
        "compile",
        "exec",
        "eval",
        # Import manipulation
        "importlib",
        "_frozen_importlib",
        "_frozen_importlib_external",
        "_imp",
        "pkgutil",
        "zipimport",
        "gc",
        "site",
        # Attribute access (getattr equivalent bypasses)
        "inspect",
        # Operator module bypasses
        "_operator",
        "operator",
        "functools",
        # Profiling/debugging (can execute code)
        "cProfile",
        "profile",
        "pdb",
        "bdb",
        "timeit",
        "trace",
        # Network - data exfiltration/download
        "socket",
        "ssl",
        "httplib",
        "http",
        "urllib",
        "urllib2",
        "requests",
        "aiohttp",
        "asyncio",  # Can run arbitrary coroutines
        "webbrowser",  # Can open arbitrary URLs
        "smtplib",
        "imaplib",
        "ftplib",
        "poplib",
        "telnetlib",
        "nntplib",
        # FFI/native code execution
        "ctypes",
        "_ctypes",
        # Pickle recursion (nested pickle attacks)
        "pickle",
        "_pickle",
        "dill",
        "cloudpickle",
        "joblib",
