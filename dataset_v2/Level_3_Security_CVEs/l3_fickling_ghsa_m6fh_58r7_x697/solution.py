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
        # File system operations
        "shutil",
        "tempfile",
        "filecmp",
        "distutils",
        # Shell/terminal
        "pydoc",  # Can run code via pydoc.pager
        "pexpect",
        # Virtual environments (can install packages)
        "venv",
        "ensurepip",
        "pip",
        # Documentation testing (can run code)
        "doctest",
        # IDLE modules (code execution)
        "idlelib",
        # Parser generators (code execution)
        "lib2to3",
        # Network services (constructors bind/listen)
        "socketserver",
        "xmlrpc",
        # Process/thread control
        "signal",
        "_signal",
        "threading",
        "_thread",
        "atexit",
        # Database/file creation
        "sqlite3",
        "_sqlite3",
        # File reading/enumeration
        "fileinput",
        "glob",
        "platform",
        "linecache",
        "difflib",
        # Code compilation (writes .pyc files)
        "compileall",
        "py_compile",
        # Memory mapping
        "mmap",
        # I/O multiplexing (enables network operations)
        "select",
        "selectors",
        # Logging (can open files and network sockets via handlers)
        "logging",
        "syslog",
