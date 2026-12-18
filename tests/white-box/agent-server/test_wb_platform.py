"""Caja blanca · Plataforma del agent-server (contratos, infraestructura, runtimes, servicios, app).

Funciones:
- contracts.public_errors.public_error_fields                      (V(G) = 11)
- infrastructure.llm.retry.retry_hints                             (V(G) = 13)
- runtimes.repository.responses.normalize_record_arrays            (V(G) = 13)
- runtimes.repository.responses.parse_json_value                   (V(G) = 6)
- services.document_indexing.splitting.split_sections              (V(G) = 11)
- agent_services.budgeting.telemetry.source_in_tool_message        (V(G) = 6)
- app.model_configuration.resolve_model_settings                   (V(G) = 9)
"""

import json
from datetime import UTC, datetime, timedelta
from email.utils import format_datetime
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from server.agent_services.budgeting.telemetry import source_in_tool_message
from server.app.errors import InvalidConfigError
from server.app.execution_config import ExecutionConfig
from server.app.model_configuration import resolve_model_settings
from server.contracts.public_errors import HIDDEN_ERROR, MESSAGES, public_error_fields
from server.infrastructure.llm.retry import retry_hints
from server.runtimes.repository.responses import (
    normalize_record_arrays,
    parse_json_value,
)
from server.services.document_indexing.splitting import split_sections

# ============================================================== public_error_fields


class TestPublicErrorFields:
    def test_c1_lista_y_escalar(self):
        """C1: lista → recursión por elemento; escalar → sin cambios."""
        assert public_error_fields([1, "x", None]) == [1, "x", None]

    @pytest.mark.parametrize(("error", "expected"), [
        (MESSAGES["execution_timeout"], MESSAGES["execution_timeout"]),
        ("Traceback: /home/user/.env KEY=abc", HIDDEN_ERROR),
        ("CancelledError", MESSAGES["execution_cancelled"]),
        ("   ", None),
    ], ids=["c2_mensaje_publico", "c3_texto_interno_oculto", "c4_cancelacion", "c5_vacio"])
    def test_c2_c5_error_texto(self, error, expected):
        """C2–C5: un 'error' de texto solo se publica si es un mensaje controlado por el host."""
        assert public_error_fields({"error": error}) == {"error": expected}

    def test_c6_error_estructurado_oculto(self):
        """C6: 'error' como dict/list → siempre oculto."""
        assert public_error_fields({"error": {"stack": "..."}}) == {"error": {"message": HIDDEN_ERROR}}

    def test_c7_result_json_recursivo(self):
        """C7: 'result' con JSON → se sanea recursivamente; texto no JSON se conserva."""
        result = public_error_fields({"result": json.dumps({"error": "secreto interno"})})
        assert json.loads(result["result"]) == {"error": HIDDEN_ERROR}
        assert public_error_fields({"result": "ok"}) == {"result": "ok"}

    def test_c8_execution_issues(self):
        """C8: incidencias: identificadores válidos, credenciales descartadas, código desconocido."""
        issue = {"id": "inv-1", "agent_id": "sk-filtrada", "termination_reason": "algo_raro",
                 "source_record_ids": ["rec-1", "AKIA0000"], "message": "detalle"}
        [public] = public_error_fields({"execution_issues": [issue, "no-dict"]})["execution_issues"]
        assert public["id"] == "inv-1" and public["agent_id"] == "unknown"
        assert public["source_record_ids"] == ["rec-1"]
        assert public["termination_reason"] == "execution_failed" and public["message"] == MESSAGES["execution_failed"]

    @pytest.mark.parametrize(("date", "expected"), [
        ("2026-12-01T10:00:00", "2026-12-01T10:00:00"), ("ayer", None), (12, None),
    ], ids=["fecha_valida", "fecha_invalida", "no_texto"])
    def test_c9_error_detail(self, date, expected):
        """C9: errorDetail: fecha ISO válida/ inválida y excepción fuera de la lista blanca."""
        detail = public_error_fields({"errorDetail": {"code": "execution_timeout", "occurredAt": date,
                                                      "exceptionType": "SecretLeakError"}})["errorDetail"]
        assert detail["occurredAt"] == expected and detail["exceptionType"] is None
        assert detail["message"] == MESSAGES["execution_timeout"]

    def test_c10_failure_con_recursos(self):
        """C10: failure: etapa desconocida → 'execute'; recursos normalizados."""
        failure = {"code": "x", "stage": "otra", "exception_type": "ValueError",
                   "resources": [{"resource": "tokens", "available": 5, "required": "mucho"}, "x"]}
        public = public_error_fields({"failure": failure})["failure"]
        assert public["stage"] == "execute" and public["exception_type"] == "ValueError"
        assert public["resources"] == [{"resource": "tokens", "available": 5, "required": None}]

    def test_c11_anidado(self):
        """C11: claves no especiales → recursión en profundidad."""
        assert public_error_fields({"data": {"error": {"a": 1}}}) == {"data": {"error": {"message": HIDDEN_ERROR}}}


# ============================================================== retry_hints

def provider_error(headers=None, details=None):
    error = RuntimeError("quota")
    if headers is not None:
        error.response = SimpleNamespace(headers=headers)
    if details is not None:
        error.details = details
    return error


def _with_null_headers():
    error = RuntimeError("quota")
    error.response = SimpleNamespace(headers=None)
    return error


class TestRetryHints:
    def test_c1_sin_informacion(self):
        """C1: sin response ni details → []."""
        assert retry_hints(RuntimeError("x")) == []

    def test_c2_retry_after_segundos(self):
        """C2: Retry-After numérico (no es fecha HTTP)."""
        [hint] = retry_hints(provider_error({"retry-after": "5"}))
        assert (hint.seconds, hint.source) == (5.0, "retry-after.seconds")

    def test_c3_retry_after_fecha_http(self):
        """C3: Retry-After como fecha HTTP futura → segundos restantes."""
        future = format_datetime(datetime.now(UTC) + timedelta(seconds=30), usegmt=True)
        [hint] = retry_hints(provider_error({"retry-after": future}))
        assert hint.source == "retry-after.http-date" and 25 <= hint.seconds <= 30

    def test_c3b_fecha_http_sin_zona_y_pasada(self):
        """C3b: fecha sin zona horaria (-0000) y ya vencida → se asume UTC y el mínimo es 0 s."""
        [hint] = retry_hints(provider_error({"retry-after": "Wed, 21 Oct 2015 07:28:00 -0000"}))
        assert (hint.seconds, hint.source) == (0, "retry-after.http-date")

    def test_c4_retry_after_ms(self):
        """C4: Retry-After-Ms con escala 0.001."""
        [hint] = retry_hints(provider_error({"retry-after-ms": "1500"}))
        assert hint.seconds == pytest.approx(1.5)

    @pytest.mark.parametrize("value", ["abc", "-1", "inf"], ids=["no_numerico", "negativo", "infinito"])
    def test_c5_valores_descartados(self, value):
        """C5: valores no numéricos, negativos o infinitos se descartan."""
        assert retry_hints(provider_error({"retry-after": value})) == []

    def test_c6_google_retry_info(self):
        """C6: details de Google (envoltura 'error') con RetryInfo; entradas no dict se ignoran."""
        details = {"error": {"details": ["x", {"@type": "type.googleapis.com/google.rpc.RetryInfo",
                                                "retryDelay": "12s"}, {"@type": "otro"}]}}
        [hint] = retry_hints(provider_error(details=details))
        assert (hint.seconds, hint.source) == (12.0, "google.rpc.RetryInfo.retryDelay")

    def test_c8_cabeceras_nulas(self):
        """C8: response.headers es None → se trata como diccionario vacío."""
        assert retry_hints(_with_null_headers()) == []

    def test_c9_ambas_cabeceras(self):
        """C9: Retry-After y Retry-After-Ms a la vez → dos pistas con su procedencia."""
        sources = [h.source for h in retry_hints(provider_error({"retry-after": "2", "retry-after-ms": "10"}))]
        assert sources == ["retry-after.seconds", "retry-after-ms"]

    @pytest.mark.parametrize("details", ["texto", {"error": "no-dict"}, {"details": None}],
                             ids=["details_no_dict", "payload_no_dict", "lista_nula"])
    def test_c10_details_no_utilizables(self, details):
        """C10: details o su payload sin la forma esperada → se ignoran."""
        assert retry_hints(provider_error(details=details)) == []

    def test_c7_retry_delay_sin_unidad(self):
        """C7: retryDelay sin sufijo 's' → se ignora."""
        details = {"details": [{"@type": "google.rpc.RetryInfo", "retryDelay": "12"}]}
        assert retry_hints(provider_error(details=details)) == []


# ============================================================== normalize_record_arrays / parse_json_value

SCHEMA = {
    "type": "object",
    "properties": {
        "items": {"type": "array", "items": {"$ref": "#/$defs/Item"}},
        "labels": {"type": "object", "additionalProperties": {"type": "string"}},
        "note": {"anyOf": [{"type": "null"}, {"type": "string"}]},
        "nothing": {"anyOf": [{"type": "null"}]},
        "tags": {"type": "array", "items": {"type": "string"}},
    },
    "$defs": {"Item": {"type": "object", "properties": {"id": {"type": "string"}}}},
}


class TestNormalizeRecordArrays:
    def test_c1_objeto_unico_envuelto_en_lista(self):
        """C1: el contrato pide array de objetos y llega un objeto → se envuelve."""
        value, dropped = normalize_record_arrays({"items": {"id": "a"}}, SCHEMA)
        assert value == {"items": [{"id": "a"}]} and dropped == ()

    def test_c2_claves_desconocidas_podadas_con_ruta(self):
        """C2: claves fuera del contrato → se eliminan y se informa su ruta con índice."""
        value, dropped = normalize_record_arrays({"items": [{"id": "a", "x": 1}], "extra": 2}, SCHEMA)
        assert value == {"items": [{"id": "a"}]} and dropped == ("items[0].x", "extra")

    def test_c3_mapa_libre_sin_poda(self):
        """C3: dict sin 'properties' (mapa libre) → se conserva entero."""
        assert normalize_record_arrays({"labels": {"k": "v"}}, SCHEMA)[0] == {"labels": {"k": "v"}}

    def test_c4_anyof_y_primitivos(self):
        """C4: anyOf con null se resuelve; primitivos y arrays de primitivos no cambian."""
        value = {"note": "texto", "nothing": None, "tags": ["a"]}
        assert normalize_record_arrays(value, SCHEMA)[0] == value

    def test_c5_array_con_valor_no_lista(self):
        """C5: array de primitivos que recibe un escalar → se devuelve tal cual."""
        assert normalize_record_arrays({"tags": "a"}, SCHEMA)[0] == {"tags": "a"}


    def test_c6_cadena_de_referencias(self):
        """C6: $ref que apunta a otro $ref → resolve() sigue la cadena."""
        schema = {"$ref": "#/$defs/A", "$defs": {"A": {"$ref": "#/$defs/B"},
                                                  "B": {"type": "object", "properties": {"k": {}}}}}
        assert normalize_record_arrays({"k": 1, "x": 2}, schema) == ({"k": 1}, ("x",))

    def test_c7_anyof_solo_null(self):
        """C7: anyOf compuesto solo por null → contrato vacío; un dict se conserva sin podar."""
        assert normalize_record_arrays({"nothing": {"a": 1}}, SCHEMA)[0] == {"nothing": {"a": 1}}

    def test_c8_referencia_ciclica_acotada(self):
        """C8: $ref cíclico → el bucle de resolve() se corta en 10 iteraciones (no se cuelga)."""
        schema = {"$ref": "#/$defs/A", "$defs": {"A": {"$ref": "#/$defs/A"}}}
        assert normalize_record_arrays({"a": 1}, schema) == ({"a": 1}, ())

    def test_c9_referencia_inexistente(self):
        """C9: $ref a una definición que no existe → contrato vacío, valor intacto."""
        assert normalize_record_arrays({"a": 1}, {"$ref": "#/$defs/Nada"}) == ({"a": 1}, ())

    def test_c10_objetos_anidados(self):
        """C10: poda en profundidad con ruta punteada."""
        schema = {"type": "object", "properties": {"outer": {"type": "object", "properties": {"in": {}}}}}
        assert normalize_record_arrays({"outer": {"in": 1, "out": 2}}, schema)[1] == ("outer.out",)

    def test_c11_array_de_objetos_con_escalar(self):
        """C11: array de objetos que recibe un escalar → no se envuelve (solo se envuelven dicts)."""
        assert normalize_record_arrays({"items": "x"}, SCHEMA)[0] == {"items": "x"}

    def test_c12_raiz_primitiva(self):
        """C12: valor raíz primitivo → se devuelve igual."""
        assert normalize_record_arrays(7, SCHEMA) == (7, ())

    def test_c13_varios_elementos_con_indices(self):
        """C13: varias entradas del array → índices correctos en las rutas descartadas."""
        value = {"items": [{"id": "a"}, {"id": "b", "z": 0}]}
        assert normalize_record_arrays(value, SCHEMA)[1] == ("items[1].z",)


class TestParseJsonValue:
    @pytest.mark.parametrize(("text", "limit", "message"), [
        (None, 10, "bounded JSON"),
        ('{"a": 1}', 7, "bounded JSON"),
        ('{"a": 1, "a": 2}', 100, "Duplicate JSON keys"),
        ('{"a": NaN}', 100, "Nonstandard JSON"),
    ], ids=["c1_no_texto", "c2_excede_limite", "c3_claves_duplicadas", "c4_nan"])
    def test_c1_c4_rechazos(self, text, limit, message):
        """C1–C4: entradas rechazadas con mensajes estables."""
        with pytest.raises(ValueError, match=message):
            parse_json_value(text, limit)

    def test_c6_infinito_anidado(self):
        """C6: constante no estándar dentro de una lista anidada → también se rechaza."""
        with pytest.raises(ValueError, match="Nonstandard JSON"):
            parse_json_value('{"a": [1, -Infinity]}', 100)

    def test_c5_limite_exacto(self):
        """C5: longitud exactamente igual al límite → aceptada."""
        assert parse_json_value('{"a": 1}', 8) == {"a": 1}


# ============================================================== split_sections

class TestSplitSections:
    def test_c1_texto_vacio(self):
        """C1: sin líneas → []."""
        assert split_sections("") == []

    def test_c2_sin_encabezados(self):
        """C2: un único bloque sin encabezados → (1, n, ())."""
        assert split_sections("hola\nmundo\n") == [(1, 2, ())]

    def test_c3_preambulo_y_secciones(self):
        """C3: el preámbulo (con su línea en blanco) es su propia sección sin encabezados y los
        rangos cubren todas las líneas sin huecos ni solapes."""
        text = "Intro\n\n# Uno\ntexto\n\n## Dos\nmás\n"
        sections = split_sections(text)
        assert [(start, end) for start, end, _ in sections] == [(1, 2), (3, 5), (6, 7)]
        assert sections[0][2] == () and [h.title for h in sections[2][2]] == ["Uno", "Dos"]

    def test_c4_encabezados_repetidos(self):
        """C4: dos encabezados idénticos → se mantienen como secciones separadas."""
        sections = split_sections("# A\nuno\n# A\ndos\n")
        assert [(start, end) for start, end, _ in sections] == [(1, 2), (3, 4)]


    def test_c5_solo_encabezado(self):
        """C5: un único encabezado sin contenido."""
        [(start, end, headings)] = split_sections("# Solo\n")
        assert (start, end, headings[0].title) == (1, 1, "Solo")

    def test_c6_seis_niveles(self):
        """C6: los seis niveles de encabezado se reconocen y anidan."""
        text = "".join(f"{'#' * level} N{level}\n" for level in range(1, 7))
        sections = split_sections(text)
        assert len(sections) == 6 and [h.level for h in sections[-1][2]] == [1, 2, 3, 4, 5, 6]

    def test_c7_almohadilla_sin_espacio(self):
        """C7: '#etiqueta' no es un encabezado → un solo bloque sin títulos."""
        assert split_sections("#etiqueta\ntexto\n") == [(1, 2, ())]

    def test_c8_lineas_en_blanco_finales(self):
        """C8: las líneas en blanco finales pertenecen a la última sección."""
        assert split_sections("# A\nuno\n\n\n")[-1][:2] == (1, 4)

    def test_c9_parrafos_de_una_misma_seccion(self):
        """C9: varios párrafos bajo el mismo encabezado se reagrupan en una sección."""
        assert [(s, e) for s, e, _ in split_sections("# A\nuno\n\ndos\n\ntres\n")] == [(1, 6)]

    def test_c10_encabezados_hermanos(self):
        """C10: encabezados del mismo nivel distintos → secciones consecutivas sin solape."""
        sections = split_sections("## A\nx\n## B\ny\n")
        assert [(s, e, h[0].title) for s, e, h in sections] == [(1, 2, "A"), (3, 4, "B")]

    def test_c11_caracteres_no_imprimibles(self):
        """C11: caracteres de control se normalizan al alinear con las líneas originales."""
        assert split_sections("# A\nuno\u0007\n") == split_sections("# A\nuno\n")


# ============================================================== source_in_tool_message

class TestSourceInToolMessage:
    @pytest.mark.parametrize("text", ["no json", json.dumps([1]), json.dumps({"status": "error", "content": "x"})],
                             ids=["c1_invalido", "c2_no_objeto", "c3_estado_no_ok"])
    def test_c1_c3_cero(self, text):
        """C1–C3: JSON inválido, no objeto o status distinto de 'ok' → 0."""
        assert source_in_tool_message(text) == 0

    def test_c4_cuenta_content_y_text(self):
        """C4: cuenta los valores de content/text tal como quedan escapados dentro del mensaje externo."""
        text = json.dumps({"status": "ok", "content": "ab", "text": 'a"b'})
        expected = sum(len(json.dumps(token)) - 2 for token in ('"ab"', '"a\\"b"'))  # 6 + 10
        assert source_in_tool_message(text) == expected == 16

    def test_c6_entrada_no_texto(self):
        """C6: None (TypeError al decodificar) → 0."""
        assert source_in_tool_message(None) == 0

    def test_c5_content_como_valor_no_cuenta(self):
        """C5: 'content' usado como valor (no como clave) no se cuenta."""
        assert source_in_tool_message(json.dumps({"status": "ok", "kind": "content", "z": "x"})) == 0


# ============================================================== resolve_model_settings

BASE = {"security": (SimpleNamespace(timeout_seconds=90),
                     SimpleNamespace(provider="gemini", name="gemini-2.5-flash", temperature=0.1, max_tokens=8000))}


def config(**model):
    extra = {key: model.pop(key) for key in ("timeout_seconds", "api_key") if key in model}
    return ExecutionConfig(model=model, **extra)


def no_key():
    return ""


class TestResolveModelSettings:
    def test_c1_hereda_la_base(self):
        """C1: sin overrides → valores de la etapa base; sin clave → clave de desarrollo."""
        settings, credentials, timeout = resolve_model_settings(BASE, "security", config(), api_key_provider=no_key)
        assert (settings.provider, settings.name, settings.temperature, settings.max_tokens, timeout) == (
            "gemini", "gemini-2.5-flash", 0.1, 8000, 90)
        assert credentials.api_key == "dev-dummy-key"

    def test_c2_sin_base_valores_por_defecto(self):
        """C2: agente sin base → gemini, 0.2, 40000 y 60 s; el nombre es obligatorio."""
        settings, _, timeout = resolve_model_settings({}, "x", config(name="m"), api_key_provider=no_key)
        assert (settings.provider, settings.temperature, settings.max_tokens, timeout) == ("gemini", 0.2, 40000, 60)

    def test_c3_sin_nombre(self):
        """C3: sin nombre ni base → InvalidConfigError."""
        with pytest.raises(InvalidConfigError, match="model.name is required"):
            resolve_model_settings({}, "x", config(), api_key_provider=no_key)

    @pytest.mark.parametrize("base", [BASE, {}], ids=["base_gemini", "sin_base"])
    def test_c4_cambio_a_groq_sin_nombre(self, base):
        """C4: cambiar a groq sin indicar modelo (con base de otro proveedor o sin base) → InvalidConfigError."""
        with pytest.raises(InvalidConfigError, match="groq"):
            resolve_model_settings(base, "security", config(provider="groq"), api_key_provider=no_key)

    @pytest.mark.parametrize("timeout", [0, -5], ids=["cero", "negativo"])
    def test_c5_timeout_no_positivo(self, timeout):
        """C5: valor límite del timeout (0 y negativo) → InvalidConfigError."""
        with pytest.raises(InvalidConfigError, match="timeout_seconds"):
            resolve_model_settings(BASE, "security", config(timeout_seconds=timeout), api_key_provider=no_key)

    def test_c4b_groq_heredado_sin_nombre(self):
        """C4b: la base ya es groq → no es un cambio de proveedor y hereda el nombre."""
        base = {"a": (None, SimpleNamespace(provider="Groq", name="llama", temperature=0.3, max_tokens=4000))}
        settings, _, timeout = resolve_model_settings(base, "a", config(provider="groq"), api_key_provider=no_key)
        assert (settings.name, timeout) == ("llama", 60)

    def test_c6_clave_de_la_peticion(self):
        """C6: la clave de la petición tiene prioridad sobre la del servidor."""
        _, credentials, _ = resolve_model_settings(BASE, "security", config(api_key="k-peticion"),
                                                   api_key_provider=lambda: "k-servidor")
        assert credentials.api_key == "k-peticion"

    def test_c7_proveedor_de_clave_con_error(self):
        """C7: el proveedor de la clave lanza ValidationError → clave de desarrollo."""
        def broken():
            ExecutionConfig.model_validate({"timeout_seconds": "no-numero"})
        with pytest.raises(ValidationError):
            broken()
        _, credentials, _ = resolve_model_settings(BASE, "security", config(), api_key_provider=broken)
        assert credentials.api_key == "dev-dummy-key"
