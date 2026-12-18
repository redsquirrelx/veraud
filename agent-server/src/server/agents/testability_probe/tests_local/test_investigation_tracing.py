"""Los tools de investigación del probe emiten spans de LangSmith."""

import langsmith

from server.agents.testability_probe.investigation import build_tools
from server.runtimes.verification.tools.code_search import CodeSearch
from server.runtimes.verification.tools.repo_reader import RepoReader


def test_investigation_tools_emit_langsmith_tool_spans(tmp_path, monkeypatch):
    captured = []
    real_traceable = langsmith.traceable

    def spy(*args, **kwargs):
        captured.append(kwargs)
        return real_traceable(*args, **kwargs)

    monkeypatch.setattr(langsmith, "traceable", spy)
    (tmp_path / "mod.py").write_text("value = 1\n", encoding="utf-8")
    tools = build_tools(RepoReader(str(tmp_path)), CodeSearch(str(tmp_path)),
                        {"tool_calls": 0, "tools": []})

    names = [tool.name for tool in tools]
    assert names == ["list_files", "read_file", "search_text", "search_imports"]
    assert [item.get("name") for item in captured] == names
    assert all(item.get("run_type") == "tool" for item in captured)
    assert all(getattr(tool.func, "__langsmith_traceable__", False) for tool in tools)
    # El wrapper no rompe la ejecución de la tool.
    assert "value = 1" in tools[1].func(path="mod.py")
