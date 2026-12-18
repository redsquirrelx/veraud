"""Caja blanca · Agentes de seguridad (SAST, Secretos, SCA y SecurityVerifier).

Técnica: caminos básicos (McCabe) + cobertura de sentencias y ramas + valores límite.
Cada prueba indica en su docstring el camino independiente que recorre.
"""

import os

import pytest
from wb_helpers import security_finding

from server.agents.security.sast_scanner.agent import SASTScannerAgent
from server.agents.security.sca_dependency.agent import SCADependencyAgent
from server.agents.security.secret_scanner.agent import SecretScannerAgent
from server.agents.security.security_verifier.test_generation import generate_test

GITHUB_TOKEN = "ghp_" + "A1b2C3d4" * 4 + "E5f6"  # 36 caracteres tras el prefijo; construido para no ser un secreto real
AWS_EXAMPLE_KEY = "AKIA" + "IOSFODNN7EXAMPLE"     # clave de ejemplo oficial de AWS


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return path


# =========================================================== SASTScannerAgent.scan_path
# V(G) = 7: bucle de archivos, filtro (no archivo | extensión), try/except, bucle de líneas,
# bucle de reglas y coincidencia.

class TestSASTScanPath:
    def test_c1_directorio_vacio(self, tmp_path):
        """C1: el bucle de archivos no itera → lista vacía."""
        assert SASTScannerAgent().scan_path(str(tmp_path)) == []

    def test_c2_extension_no_soportada_y_subdirectorio(self, tmp_path):
        """C2: filtro verdadero (subdirectorio y .txt) → se omiten aunque contengan el patrón."""
        write(tmp_path / "sub" / "notas.txt", 'query = "SELECT * FROM t WHERE id=" + uid')
        assert SASTScannerAgent().scan_path(str(tmp_path)) == []

    def test_c3_archivo_sin_coincidencias(self, tmp_path):
        """C3: archivo válido, bucle de reglas sin coincidencia."""
        write(tmp_path / "ok.py", "def suma(a, b):\n    return a + b\n")
        assert SASTScannerAgent().scan_path(str(tmp_path)) == []

    def test_c4_inyeccion_sql_con_numero_de_linea(self, tmp_path):
        """C4: coincidencia de SQLI-001; verifica línea, identificador y texto recortado."""
        write(tmp_path / "db.py", '\n    cur.execute("SELECT * FROM users WHERE id=" + uid)\n')
        [finding] = SASTScannerAgent().scan_path(str(tmp_path))
        assert (finding.rule_id, finding.line_number, finding.finding_id) == ("SQLI-001", 2, "FIND-SAST-0001")
        assert finding.snippet.startswith("cur.execute")

    def test_c5_deserializacion_y_contador(self, tmp_path):
        """C5: dos reglas distintas en dos archivos → el contador avanza (0001, 0002)."""
        write(tmp_path / "a.py", "data = pickle.loads(raw)\n")
        write(tmp_path / "b.java", "Object o = in.readObject();\n")
        findings = SASTScannerAgent().scan_path(str(tmp_path))
        assert {f.rule_id for f in findings} == {"DESER-001"}
        assert sorted(f.finding_id for f in findings) == ["FIND-SAST-0001", "FIND-SAST-0002"]

    def test_c6_ruta_de_archivo_individual_y_extension_mayuscula(self, tmp_path):
        """C6: rama path.is_dir() falsa (archivo suelto) y extensión .JS en mayúsculas."""
        target = write(tmp_path / "ORDERS.JS", "db.query('SELECT * FROM o WHERE id=' + req.params.id)\n")
        assert [f.rule_id for f in SASTScannerAgent().scan_path(str(target))] == ["SQLI-001"]

    @pytest.mark.skipif(
        not hasattr(os, "geteuid") or os.geteuid() == 0,
        reason="la plataforma no permite verificar permisos de lectura como usuario no root",
    )
    def test_c7_error_de_lectura(self, tmp_path):
        """C7: OSError al abrir → se ignora el archivo y continúa."""
        target = write(tmp_path / "locked.py", "pickle.loads(x)\n")
        target.chmod(0)
        try:
            assert SASTScannerAgent().scan_path(str(tmp_path)) == []
        finally:
            target.chmod(0o600)


# ========================================================== SecretScannerAgent.scan_path
# V(G) = 7, misma estructura con lista de extensiones excluidas.

class TestSecretScanPath:
    def test_c1_extension_excluida(self, tmp_path):
        """C1: .png/.db excluidos aunque contengan una clave."""
        write(tmp_path / "img.png", AWS_EXAMPLE_KEY)
        assert SecretScannerAgent().scan_path(str(tmp_path)) == []

    @pytest.mark.parametrize(("line", "rule"), [
        (f"KEY = '{AWS_EXAMPLE_KEY}'", "SEC-AWS-001"),
        (f"TOKEN = '{GITHUB_TOKEN}'", "SEC-GHP-002"),
        ("password = 'S3cr3t!'", "SEC-PWD-003"),
    ], ids=["c2_aws", "c3_github", "c4_password"])
    def test_c2_c4_cada_patron(self, tmp_path, line, rule):
        """C2–C4: cada regla del catálogo produce su hallazgo."""
        write(tmp_path / "cfg.env", line + "\n")
        assert [f.rule_id for f in SecretScannerAgent().scan_path(str(tmp_path))] == [rule]

    @pytest.mark.parametrize(("value", "detected"), [("12345", False), ("123456", True)],
                             ids=["5_caracteres", "6_caracteres"])
    def test_c5_valor_limite_longitud_contrasena(self, tmp_path, value, detected):
        """C5: valor límite de la regla SEC-PWD-003 (mínimo 6 caracteres)."""
        write(tmp_path / "s.py", f"secret = '{value}'\n")
        assert bool(SecretScannerAgent().scan_path(str(tmp_path))) is detected

    @pytest.mark.skipif(
        not hasattr(os, "geteuid") or os.geteuid() == 0,
        reason="la plataforma no permite verificar permisos de lectura como usuario no root",
    )
    def test_c7_error_de_lectura(self, tmp_path):
        """C7: OSError al abrir → se ignora el archivo."""
        target = write(tmp_path / "s.py", "password = '123456'\n")
        target.chmod(0)
        try:
            assert SecretScannerAgent().scan_path(str(tmp_path)) == []
        finally:
            target.chmod(0o600)

    def test_c6_sin_secretos(self, tmp_path):
        """C6: contraseña leída del entorno → sin hallazgos."""
        write(tmp_path / "s.py", "password = os.environ['DB_PASSWORD']\n")
        assert SecretScannerAgent().scan_path(str(tmp_path)) == []


# ===================================================== SCADependencyAgent.scan_dependencies
# V(G) = 5: bucle de manifiestos, try/except, bucle de dependencias, coincidencia.

class TestSCAScanDependencies:
    def test_c1_sin_manifiestos(self, tmp_path):
        """C1: no hay requirements.txt ni package.json."""
        write(tmp_path / "main.py", "import requests\n")
        assert SCADependencyAgent().scan_dependencies(str(tmp_path)) == []

    def test_c2_manifiesto_sin_dependencias_catalogadas(self, tmp_path):
        """C2: manifiesto presente sin coincidencias."""
        write(tmp_path / "requirements.txt", "flask==3.0.0\n")
        assert SCADependencyAgent().scan_dependencies(str(tmp_path)) == []

    def test_c3_dos_ecosistemas(self, tmp_path):
        """C3: requests en requirements.txt y express en package.json (subcarpeta)."""
        write(tmp_path / "requirements.txt", "requests==2.25.1\n")
        write(tmp_path / "web" / "package.json", '{"dependencies": {"express": "4.17.1"}}')
        rules = sorted(f.rule_id for f in SCADependencyAgent().scan_dependencies(str(tmp_path)))
        assert rules == ["CVE-2021-33503", "CVE-2022-24999"]

    def test_c4_coincidencia_por_subcadena(self, tmp_path):
        """C4: la comparación es por subcadena: 'requests-oauthlib' también coincide.

        Documenta el comportamiento actual (posible falso positivo del escáner).
        """
        write(tmp_path / "requirements.txt", "requests-oauthlib==1.3.1\n")
        assert [f.rule_id for f in SCADependencyAgent().scan_dependencies(str(tmp_path))] == ["CVE-2021-33503"]

    @pytest.mark.skipif(
        not hasattr(os, "geteuid") or os.geteuid() == 0,
        reason="la plataforma no permite verificar permisos de lectura como usuario no root",
    )
    def test_c5_error_de_lectura(self, tmp_path):
        """C5: OSError al leer el manifiesto → se omite sin fallar."""
        target = write(tmp_path / "requirements.txt", "requests\n")
        target.chmod(0)
        try:
            assert SCADependencyAgent().scan_dependencies(str(tmp_path)) == []
        finally:
            target.chmod(0o600)


# ====================================================== SecurityVerifier · generate_test
# V(G) = 12 (Ruff C901). Caminos independientes:

SQLI_SOURCE = '''
def get_user(cursor, user_id):
    cursor.execute("SELECT * FROM users WHERE id=" + user_id)
'''


class TestGenerateTest:
    @pytest.mark.parametrize(("target", "rule", "ecosystem"), [
        ("requirements.txt", "CVE-2021-33503", "pypi"),
        ("package.json", "CVE-2022-24999", "npm"),
    ], ids=["c1_pypi", "c2_npm"])
    def test_c1_c2_sca_manifiesto(self, target, rule, ecosystem):
        """C1/C2: regla SCA sobre su manifiesto → prueba de integración del ecosistema correcto."""
        test = generate_test(security_finding(rule), "", target)
        assert test.kind == "integración" and f"ECOSYSTEM = {ecosystem!r}" in test.code

    def test_c3_sca_sin_aviso_para_el_ecosistema(self):
        """C3: requests declarado en package.json → (npm, requests) no tiene aviso → None."""
        assert generate_test(security_finding("CVE-2021-33503"), "", "package.json") is None

    def test_c4_extension_no_python(self):
        """C4: SAST sobre .js → sin plantilla dinámica."""
        assert generate_test(security_finding("SQLI-001"), "db.query('x' + y)", "orders.js") is None

    def test_c5_sintaxis_invalida(self):
        """C5: SyntaxError al analizar el AST → None."""
        assert generate_test(security_finding("SQLI-001"), "def (:", "x.py") is None

    def test_c6_sqli_fuera_de_funcion(self):
        """C6: la línea no está dentro de una función → None."""
        assert generate_test(security_finding("SQLI-001", 1), 'q = "SELECT " + x\n', "x.py") is None

    def test_c7_sqli_en_metodo(self):
        """C7: la función es un método de clase → None (no se puede invocar aislada)."""
        source = "class Repo:\n    def get(self, cursor, uid):\n        cursor.execute('S' + uid)\n"
        assert generate_test(security_finding("SQLI-001", 3), source, "x.py") is None

    def test_c8_sqli_receptor_identificado(self):
        """C8: el receptor de .execute() es un parámetro → se sustituye por el cursor espía."""
        test = generate_test(security_finding("SQLI-001", 3), SQLI_SOURCE, "db/users.py")
        assert test.kind == "integración" and "arguments = [spy, PAYLOAD]" in test.code and "get_user" in test.code

    def test_c9_sqli_conexion_por_nombre(self):
        """C9: no hay receptor directo, pero un parámetro se llama 'conn' → respaldo por nombre."""
        source = "def run(conn, uid):\n    sql = 'SELECT ' + uid\n    return sql\n"
        test = generate_test(security_finding("SQLI-001", 2), source, "x.py")
        assert "arguments = [spy, PAYLOAD]" in test.code and "run()" in test.technique

    def test_c10_sqli_sin_conexion(self):
        """C10: ningún parámetro es una conexión → None."""
        source = "def build(uid):\n    return 'SELECT ' + uid\n"
        assert generate_test(security_finding("SQLI-001", 2), source, "x.py") is None

    @pytest.mark.parametrize(("source", "expected"), [
        ("def load():\n    return pickle.loads(DATA)\n", None),
        ("def load(raw):\n    return pickle.loads(raw)\n", "caja negra"),
    ], ids=["c11_sin_parametros", "c12_con_parametro"])
    def test_c11_c12_deserializacion(self, source, expected):
        """C11/C12: DESER-001 requiere al menos un parámetro para inyectar el objeto pickle."""
        test = generate_test(security_finding("DESER-001", 2), source, "s.py")
        assert (test.kind if test else None) == expected

    @pytest.mark.parametrize(("source", "expected"), [
        ("DB_PASSWORD = 'S3cr3tPass'\n", "caja negra"),
        ("DB_PASSWORD = os.getenv('DB_PASSWORD')\n", None),
    ], ids=["c13_literal", "c14_desde_entorno"])
    def test_c13_c14_secretos(self, source, expected):
        """C13/C14: solo una asignación de módulo con texto literal genera la prueba de caja negra."""
        test = generate_test(security_finding("SEC-PWD-003", 1), source, "settings.py")
        assert (test.kind if test else None) == expected
        if test:
            assert "S3cr3tPass" not in test.code  # la prueba nunca contiene el valor

    def test_c15_regla_desconocida(self):
        """C15: regla Python sin plantilla → None."""
        assert generate_test(security_finding("XSS-999", 1), "x = 1\n", "x.py") is None
