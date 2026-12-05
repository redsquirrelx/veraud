"""Caja blanca · Lógica determinista de los agentes de análisis.

Funciones:
- functional_adequacy.exploratory._looks_like_stub                        (V(G) = 18)
- finding_resolution.diagnostics.error_details                            (V(G) = 9)
- architecture_context.routing.route_after_extraction                     (V(G) = 9)
- maintainability.v2 responsibility_doc_driven.planning._domain_match     (V(G) = 6)
"""

import json
from types import SimpleNamespace

import pytest
from langchain_core.exceptions import OutputParserException
from langgraph.graph import END
from pydantic import BaseModel, Field, ValidationError

from server.agents.architecture_context.routing import route_after_extraction
from server.agents.architecture_context.schemas import RetrievalRecord
from server.agents.finding_resolution.diagnostics import error_details
from server.agents.functional_adequacy.exploratory import _looks_like_stub
from server.agents.maintainability.v2.modularity.responsibility_doc_driven.planning import (
    _domain_match,
)

# ============================================================== _looks_like_stub


class TestLooksLikeStub:
    @pytest.mark.parametrize("snippet", [
        "",
        "   \n\n",
        "# solo un comentario\n// y otro",
        "def run():\n    pass",
        "def run():\n    ...",
        "def run():\n    raise NotImplementedError",
        'def run():\n    """Docstring de una línea."""\n    pass',
        'def run():\n    """\n    return 42\n    """\n    pass',
        "function run() {\n  /* bloque\n     return 1; */\n}",
        "/* bloque en una línea */\n{\n}",
        "function run() {\n  throw new Error('not implemented');\n}",
        " * línea de JSDoc",
        "def run(): pass",
        "def run(): # comentario",
        "def run(): ",
        'def run(): """solo docstring"""',
    ], ids=["c1_vacio", "c2_solo_blancos", "c3_comentarios", "c4_pass", "c5_ellipsis", "c6_not_implemented",
            "c7_docstring_una_linea", "c8_docstring_multilinea", "c9_comentario_bloque_multilinea",
            "c10_bloque_una_linea_y_llaves", "c11_throw_js", "c12_linea_asterisco",
            "c13_inline_pass", "c14_inline_comentario", "c15_inline_vacio", "c15b_inline_docstring"])
    def test_es_stub(self, snippet):
        """Caminos que terminan en True: todo lo leído es ruido o una sentencia de stub."""
        assert _looks_like_stub(snippet) is True

    @pytest.mark.parametrize("snippet", [
        "def run():\n    return 42",
        'def run():\n    """doc"""\n    return compute()',
        "def run(): return 1",
        "function run() { return 1; }",
        "class Service:\n    def run(self):\n        self.count += 1",
    ], ids=["c16_return", "c17_docstring_y_codigo", "c18_inline_python", "c19_inline_js", "c20_metodo_con_cuerpo"])
    def test_no_es_stub(self, snippet):
        """Caminos que terminan en False: hay al menos una línea con significado."""
        assert _looks_like_stub(snippet) is False


# ============================================================== error_details

class Contract(BaseModel):
    score: int = Field(ge=0, le=10)
    name: str


class Wrapper(BaseModel):
    contract: Contract


def validation_error(payload):
    try:
        Contract.model_validate(payload)
    except ValidationError as error:
        return error
    raise AssertionError("se esperaba ValidationError")


class TestErrorDetails:
    def test_c1_validacion_con_campo_conocido_y_restriccion(self):
        """C1: ValidationError → campo del contrato visible y restricción numérica conservada."""
        category, issues = error_details(validation_error({"score": 99, "name": "x"}), Contract)
        assert category == "pydantic_validation"
        assert issues == [{"field": "score", "rule": "less_than_equal", "constraints": {"le": 10}}]

    def test_c2_campo_desconocido_enmascarado_y_prefijo(self):
        """C2: sin esquema, ningún nombre de campo escapa; el prefijo se antepone."""
        _, issues = error_details(validation_error({"score": 1}), None, prefix=("result",))
        assert issues[0]["field"] == "result.<field>" and issues[0]["rule"] == "missing"

    def test_c2b_campos_de_modelos_anidados(self):
        """C2b: el esquema tiene $defs → los campos de modelos anidados también son visibles."""
        try:
            Wrapper.model_validate({"contract": {"score": 1}})
        except ValidationError as error:
            _, issues = error_details(error, Wrapper)
        assert issues[0]["field"] == "contract.name"

    def test_c3_json_invalido_dentro_de_validacion(self):
        """C3: errores json_invalid → categoría malformed_response."""
        try:
            Contract.model_validate_json("{no json")
        except ValidationError as error:
            category, _ = error_details(error, Contract)
        assert category == "malformed_response"

    def test_c4_json_decode_error(self):
        """C4: json.JSONDecodeError → línea y columna, sin el contenido."""
        try:
            json.loads('{"a": }')
        except json.JSONDecodeError as error:
            assert error_details(error, Contract) == ("malformed_response", [
                {"field": "response", "rule": "invalid_json", "line": 1, "column": 7}])

    @pytest.mark.parametrize(("message", "rule"), [
        ("Model output must be bounded JSON text.", "bounded_json_text_required"),
        ("Duplicate JSON keys are not permitted.", "duplicate_json_keys"),
        ("Nonstandard JSON numeric constants are not permitted.", "nonstandard_json_constant"),
    ])
    def test_c5_reglas_de_parseo_conocidas(self, message, rule):
        """C5: ValueError con un mensaje del parser → regla estable."""
        assert error_details(ValueError(message), None)[1] == [{"field": "response", "rule": rule}]

    def test_c6_causa_encadenada(self):
        """C6: el ValidationError está en __cause__ → el bucle recorre la cadena."""
        try:
            try:
                Contract.model_validate({"score": -1, "name": "x"})
            except ValidationError as inner:
                raise RuntimeError("envoltura") from inner
        except RuntimeError as outer:
            category, issues = error_details(outer, Contract)
        assert category == "pydantic_validation" and issues[0]["constraints"] == {"ge": 0}

    def test_c7_output_parser_exception(self):
        """C7: sin causa reconocible pero OutputParserException → output_parser_error."""
        assert error_details(OutputParserException("x"), None)[1][0]["rule"] == "output_parser_error"

    def test_c8_error_generico(self):
        """C8: cualquier otro error → structured_response_parse_failed."""
        assert error_details(RuntimeError("detalle interno"), None) == (
            "malformed_response", [{"field": "response", "rule": "structured_response_parse_failed"}])

    def test_c9_ciclo_de_causas(self):
        """C9: causa cíclica → el conjunto 'seen' evita el bucle infinito."""
        first, second = RuntimeError("a"), RuntimeError("b")
        first.__cause__, second.__cause__ = second, first
        assert error_details(first, None)[1][0]["rule"] == "structured_response_parse_failed"


# ============================================================== route_after_extraction

def state(**values):
    base = {"coverage_assessment_status": "completed", "retrieval_round": 1}
    base.update(values)
    return base


def record(status):
    return RetrievalRecord.model_construct(status=status)


class TestRouteAfterExtraction:
    def test_c1_motivo_previo(self):
        """C1: ya existe context_stop_reason → END."""
        assert route_after_extraction(state(context_stop_reason="budget")) == END

    @pytest.mark.parametrize("status", ["error", "limited"])
    def test_c2_recuperacion_incompleta(self, status):
        """C2: la última ronda tiene un registro error/limited → END (retrieval_incomplete)."""
        trace = []
        value = state(retrieval_plan=SimpleNamespace(tasks=[1]), retrieval_history=[record("ok"), record(status)])
        assert route_after_extraction(value, trace=lambda *a, **k: trace.append(k)) == END
        assert trace[0]["reason"] == "retrieval_incomplete"

    def test_c3_historial_antiguo_no_cuenta(self):
        """C3: el error está fuera de la última ronda (latest_count=1) → no bloquea."""
        value = state(retrieval_plan=SimpleNamespace(tasks=[1]), retrieval_history=[record("error"), record("ok")])
        trace = []
        assert route_after_extraction(value, trace=lambda *a, **k: trace.append(k)) == END
        assert trace[0]["reason"] == "coverage_complete"  # no retrieval_incomplete

    def test_c4_cobertura_no_evaluada(self):
        """C4: coverage_assessment_status distinto de 'completed' → END."""
        assert route_after_extraction(state(coverage_assessment_status="pending")) == END

    @pytest.mark.parametrize(("round_", "expected"), [(2, END), (1, "plan_retrieval")],
                             ids=["limite_alcanzado", "bajo_el_limite"])
    def test_c5_limite_de_iteraciones(self, round_, expected):
        """C5: valor límite retrieval_round >= max_iterations con categorías pendientes."""
        value = state(retrieval_round=round_, pending_categories=["components"])
        assert route_after_extraction(value, max_iterations=2) == expected

    def test_c6_sin_nuevas_afirmaciones(self):
        """C6: modo diversidad, ronda > 1 y ninguna afirmación nueva → END."""
        value = state(retrieval_round=2, new_assertions_by_category={"components": []})
        trace = []
        route_after_extraction(value, maximize_claim_diversity=True, trace=lambda *a, **k: trace.append(k))
        assert trace[0]["reason"] == "no_new_assertions"

    def test_c7_categorias_pendientes(self):
        """C7: hay categorías pendientes → volver a planificar."""
        assert route_after_extraction(state(pending_categories=["components"])) == "plan_retrieval"

    def test_c8_variedad_documental(self):
        """C8: modo diversidad y un documento aún no recuperado → volver a planificar."""
        value = state(documents=[SimpleNamespace(path="docs/a.md"), SimpleNamespace(path="docs/b.md")],
                      retrieved_sections=[SimpleNamespace(path="docs/a.md")])
        assert route_after_extraction(value, maximize_claim_diversity=True) == "plan_retrieval"

    def test_c9_cobertura_completa(self):
        """C9: ninguna condición se cumple → END (coverage_complete)."""
        trace = []
        assert route_after_extraction(state(), trace=lambda *a, **k: trace.append(k)) == END
        assert trace[0]["reason"] == "coverage_complete"


# ============================================================== _domain_match

FILES = {
    "f1": SimpleNamespace(id="f1", path="src/billing/invoice_service.py", module_name="billing.invoice_service"),
    "f2": SimpleNamespace(id="f2", path="src/billing/payment_gateway.py", module_name="billing.payment_gateway"),
}
SYMBOLS = {"f1": [SimpleNamespace(name="InvoiceService")], "f2": [SimpleNamespace(name="charge")]}


def claim(subject, related=None):
    return SimpleNamespace(subject=subject, related_subjects=related)


class TestDomainMatch:
    def test_c1_sin_tokens(self):
        """C1: solo palabras cortas o vacías → unmapped."""
        assert _domain_match(claim("de la API"), FILES, SYMBOLS)[1] == "unmapped"

    def test_c2_un_componente(self):
        """C2: los tokens resuelven un único archivo → applicable."""
        assert _domain_match(claim("Invoice service"), FILES, SYMBOLS)[:2] == (
            "src/billing/invoice_service.py", "applicable")

    def test_c3_varios_componentes(self):
        """C3: 'billing' aparece en ambos → uncertain, sin atribución arbitraria."""
        assert _domain_match(claim("Billing"), FILES, SYMBOLS)[:2] == (None, "uncertain")

    def test_c5_sujetos_relacionados_desambiguan(self):
        """C5: related_subjects añade tokens y reduce 'billing' a un único componente."""
        assert _domain_match(claim("Billing", ["payment"]), FILES, SYMBOLS)[1] == "applicable"

    def test_c6_solo_palabras_vacias(self):
        """C6: palabras de 4+ letras pero en la lista de exclusión → sin tokens."""
        assert _domain_match(claim("with from that this"), FILES, SYMBOLS)[1] == "unmapped"

    def test_c7_coincidencia_por_simbolo_y_modulo_nulo(self):
        """C7: el token solo aparece en un símbolo; module_name None no rompe el índice."""
        files = {"f3": SimpleNamespace(id="f3", path="src/x.py", module_name=None)}
        symbols = {"f3": [SimpleNamespace(name="ledger")]}
        assert _domain_match(claim("Ledger"), files, symbols)[:2] == ("src/x.py", "applicable")

    def test_c4_ningun_componente(self):
        """C4: tokens sin coincidencia → unmapped."""
        assert _domain_match(claim("Shipping", ["warehouse"]), FILES, SYMBOLS)[:2] == (None, "unmapped")
