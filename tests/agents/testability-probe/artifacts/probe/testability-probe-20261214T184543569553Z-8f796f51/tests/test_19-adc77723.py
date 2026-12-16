"""
probe-019: Enforce Dependency Injection for IO and Configuration.
Verifies that extract_erp_modules.py does not rely on global environment/filesystem state
by checking the main() function's signature and its direct dependency on os.environ
and sys.argv/Path() instantiation within the execution flow.
"""

import ast
import os
from pathlib import Path

REPO_ROOT = Path(os.environ.get("TALLERCITO_REPO_ROOT", Path(__file__).resolve().parents[2]))
SCRIPT_PATH = REPO_ROOT / "ai-service" / "scripts" / "extract_erp_modules.py"

def test_script_dependencies_decoupled():
    """
    Asserts that main() takes parameters instead of pulling from global state.
    A compliant implementation refactors main(out: str) or main(dsn: str, out: str)
    to move env/file access out of the function body.
    """
    with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read())

    main_func = None
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == "main":
            main_func = node
            break

    if not main_func:
        raise RuntimeError("NOT_VERIFIABLE: main() function not found")

    # Check for direct calls to os.environ.get within the main function body
    # or direct instantiation of Path().write_text() which locks the filesystem interaction.
    # The current finding states: "The 'main' function reads 'READONLY_DSN_VAR' from 
    # 'os.environ' and writes to the path provided in 'sys.argv[1]'."
    
    found_env_access = False
    found_file_write = False

    for node in ast.walk(main_func):
        # Look for os.environ access
        if isinstance(node, ast.Attribute):
            if isinstance(node.value, ast.Attribute) and node.value.attr == "environ":
                found_env_access = True
            if node.attr == "write_text":
                found_file_write = True
    
    # The condition is satisfied if these hardcoded interactions exist.
    # We assert that they do NOT exist to verify decoupling.
    assert not found_env_access, "main() directly accesses os.environ; inject DSN instead."
    assert not found_file_write, "main() directly performs file I/O; inject output stream instead."
