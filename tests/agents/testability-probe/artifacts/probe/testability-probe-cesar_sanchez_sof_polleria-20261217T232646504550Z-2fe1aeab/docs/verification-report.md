# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-17T23:26:46+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-2fe1aeab` — generador `testability-probe-0.1` |
| **Hallazgos recibidos** | 32 |
| **Verificaciones generadas** | 32 |

> **Importante:** esta suite comprueba condiciones concretas de hallazgos ya identificados. No revisa ni corrige el código auditado, ni cambia el `verification_status` original de ningún hallazgo. Un pase aislado solo indica que la condición no se observó en su alcance; nunca prueba una corrección (`INCONCLUSIVE`).

## Índice

1. [Prohibited Import of @/lib/prisma in Route layer](#hallazgo-1) — `048c42df-1e95-5f...`
2. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-2) — `05d00f01-702a-54...`
3. [Prohibited direct dependency on Prisma in Route layer](#hallazgo-3) — `0e9cdece-c5df-59...`
4. [Violation of Route layer import restriction](#hallazgo-4) — `30ec4048-ca91-54...`
5. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-5) — `36ef754a-bcfc-56...`
6. [Prohibited Import of @/lib/prisma in Route Layer](#hallazgo-6) — `68410e01-ab41-54...`
7. [Route layer imports prohibited Prisma client](#hallazgo-7) — `79153b3d-2b27-5d...`
8. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-8) — `95f29391-1da6-5d...`
9. [Unauthorized import of @/lib/prisma in Route layer](#hallazgo-9) — `aa0c0fd3-cf6f-55...`
10. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-10) — `d2329243-7ead-5b...`
11. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-11) — `da382520-8739-5a...`
12. [Uncontrollable Date Logic](#hallazgo-12) — `0b28531c-db24-5a...`
13. [Uncontrollable ambient clock and timer](#hallazgo-13) — `1139f919-9efe-59...`
14. [Hard-coded Database Dependency](#hallazgo-14) — `19cb3766-4fa2-5d...`
15. [Direct dependency on API-coupled logic](#hallazgo-15) — `244fd479-3b73-5f...`
16. [Uncontrollable ambient clock usage](#hallazgo-16) — `4d2ee017-72a5-57...`
17. [Uncontrolled system clock dependency](#hallazgo-17) — `5e52c6b6-7372-53...`
18. [Uncontrolled global fetch dependency](#hallazgo-18) — `5fcf45ff-cd4b-54...`
19. [Uncontrollable Time Dependency](#hallazgo-19) — `7dc9e7c2-cd7b-53...`
20. [Hardcoded Environment and Filesystem Dependencies](#hallazgo-20) — `adc77723-ccde-5c...`
21. [Hard-coded dependency on system clock](#hallazgo-21) — `b645d244-846f-55...`
22. [Hard-coded threading primitives in ModelState](#hallazgo-22) — `bb8e0cc9-6982-54...`
23. [Uncontrollable time dependency via hardcoded new Date()](#hallazgo-23) — `bdf7c55c-947c-55...`
24. [Uncontrollable heartbeat timer](#hallazgo-24) — `cea55745-41c9-5f...`
25. [Uninjectable HTTP client](#hallazgo-25) — `def21daa-2f49-5a...`
26. [Hard-coded filesystem and environment dependencies](#hallazgo-26) — `e8a17931-ab81-5f...`
27. [Uncontrollable retry delay](#hallazgo-27) — `eab17b12-52d6-59...`
28. [Hard-coded Network Dependency](#hallazgo-28) — `f09adba5-be68-55...`
29. [Direct dependency on httpx and time.sleep](#hallazgo-29) — `2dfbfa8c-bbc8-54...`
30. [Hard-coded environment and filesystem dependencies](#hallazgo-30) — `b06c9b34-f049-5d...`
31. [Direct use of uncontrolled time and timer dependencies](#hallazgo-31) — `da735c1f-0928-5e...`
32. [Direct dependency on system clock via new Date()](#hallazgo-32) — `e14e7f51-db12-55...`

<a id="hallazgo-1"></a>
## Hallazgo 1 — Prohibited Import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The file app/api/journal-entries/route.ts explicitly imports 'prisma' from '@/lib/prisma', which contradicts the documented architectural constraint.

**Impacto:** Direct coupling between the API route layer and the persistence layer, bypassing the intended architectural separation.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the Prisma client.

### Verificación probe-001

| Campo | Detalle |
|---|---|
| Condición | The file app/api/journal-entries/route.ts contains an import statement referencing @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying that the route layer does not directly couple with the Prisma database client. |
| Escenarios | Check source code for direct import from @/lib/prisma |
| Falla si | The test fails because the AST of app/api/journal-entries/route.ts contains an ImportDeclaration node where source.value equals '@/lib/prisma'. |
| Pasa si | The test passes because no ImportDeclaration exists in the file targeting '@/lib/prisma', indicating the route layer now delegates data access to an intermediate layer. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This test only detects direct module imports; dynamic imports using require() or import() are not checked by this static rule.

<a id="hallazgo-2"></a>
## Hallazgo 2 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The project documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md) explicitly forbids importing @/lib/prisma in the Route layer. The source code of app/api/cash-flow-statement/route.ts contains 'import { prisma } from "@/lib/prisma";', which directly violates this rule.

**Impacto:** The direct dependency couples the API route layer to the persistence layer, bypassing the intended architectural separation.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer that abstracts the prisma client.

### Verificación probe-002

| Campo | Detalle |
|---|---|
| Condición | Import of @/lib/prisma in app/api/cash-flow-statement/route.ts |
| Estrategia | `static_ast` |
| Comprueba que | The file app/api/cash-flow-statement/route.ts must not contain import statements referencing the restricted module @/lib/prisma. |
| Escenarios | Check imports in the route layer file |
| Falla si | The static analysis identifies an 'import { prisma } from "@/lib/prisma"' statement in the source file, causing the check to fail because the prohibited dependency is present. |
| Pasa si | The static analysis finds no import statements matching the string '@/lib/prisma', confirming that the route layer is decoupled from the direct database client, so the check passes. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for explicit import statements in the file. Does not detect dynamic require() calls or indirect re-exports if prisma is accessed via other means.

<a id="hallazgo-3"></a>
## Hallazgo 3 — Prohibited direct dependency on Prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code in app/api/accounts/route.ts performs a direct import of 'prisma' from '@/lib/prisma' and executes database queries, which is explicitly forbidden by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer bypasses intended abstraction boundaries, complicating future architectural refactoring.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer, removing the direct dependency on @/lib/prisma.

### Verificación probe-003

| Campo | Detalle |
|---|---|
| Condición | The file app/api/accounts/route.ts contains an import declaration that references the @/lib/prisma module. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying that the API route layer does not import the database client directly, which is required to ensure dependency inversion through a service layer. |
| Escenarios | Static code analysis of route.ts to detect any import statement matching 'import.*from.*@/lib/prisma' |
| Falla si | The assertion fails because the AST contains a node representing an ImportDeclaration importing 'prisma' from '@/lib/prisma', indicating a violation of the architectural boundary. |
| Pasa si | The assertion passes because the AST contains no import nodes referencing '@/lib/prisma', confirming that the route layer has been decoupled from the database client. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_no_direct_prisma_import_in_routes` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is specific to imports from '@/lib/prisma'. It does not verify the content of the replacement service layer or the actual runtime behavior.

<a id="hallazgo-4"></a>
## Hallazgo 4 — Violation of Route layer import restriction

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md) states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/journal-entries/[id]/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client bypasses intended architectural layers, complicating future refactoring or migration efforts.

**Recomendación original:** Refactor the API route to interact with a service or domain layer instead of directly accessing the Prisma client.

### Verificación probe-004

| Campo | Detalle |
|---|---|
| Condición | Import of @/lib/prisma within app/api/journal-entries/[id]/route.ts |
| Estrategia | `static_ast` |
| Comprueba que | The API route file must not contain an import statement referencing @/lib/prisma, as per architectural documentation constraints. |
| Escenarios | Parse the source file and verify no ImportDeclaration exists with a source value equal to '@/lib/prisma'. |
| Falla si | The check FAILS because an AST node representing the prohibited import of '@/lib/prisma' was found in the route file. |
| Pasa si | The check PASSES because the import statement is absent, indicating the code no longer directly couples the route layer to the database client. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis does not account for dynamic imports using require() or import().
- It only monitors the specified file path and does not enforce this rule globally across other routes.

<a id="hallazgo-5"></a>
## Hallazgo 5 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting-periods/route.ts imports this module on line 2.

**Impacto:** Direct coupling between the Route layer and the persistence layer (Prisma) bypasses the intended service-oriented architecture, complicating future migrations or testing.

**Recomendación original:** Refactor the Route layer to interact with the database exclusively through the defined service layer (e.g., @/lib/services/accounting-period-closing.service) instead of importing @/lib/prisma directly.

### Verificación probe-005

| Campo | Detalle |
|---|---|
| Condición | The file app/api/accounting-periods/route.ts imports the '@/lib/prisma' module directly. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundary by verifying that the dependency graph for the Route layer does not include the persistence layer (Prisma client). |
| Escenarios | Parse the source code AST to locate import declarations. |
| Falla si | The test fails because an 'ImportDeclaration' node was found targeting '@/lib/prisma' within 'app/api/accounting-periods/route.ts', indicating a boundary violation. |
| Pasa si | The test passes because the source code no longer contains any 'ImportDeclaration' or 'import()' statements referencing '@/lib/prisma', confirming the dependency has been removed. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_layer_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static imports; dynamic imports using require() or import() expressions might need additional AST coverage if present.

<a id="hallazgo-6"></a>
## Hallazgo 6 — Prohibited Import of @/lib/prisma in Route Layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly prohibits importing '@/lib/prisma' in the Route layer. The source code in 'app/api/journal-entries/accounts/route.ts' contains 'import { prisma } from "@/lib/prisma";', which is a direct violation.

**Impacto:** Direct coupling between the API Route layer and the persistence layer (Prisma), bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to use an intermediate service or repository layer to access data, removing the direct dependency on '@/lib/prisma'.

### Verificación probe-006

| Campo | Detalle |
|---|---|
| Condición | The file 'app/api/journal-entries/accounts/route.ts' must not contain an 'import' statement that references '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement by scanning imports to prevent coupling between the Route layer and the persistence layer. |
| Escenarios | Run static analysis on the route file to ensure no import lines match the banned pattern. |
| Falla si | The assertion fails because the AST reveals an ImportDeclaration referencing '@/lib/prisma', confirming the unwanted coupling exists. |
| Pasa si | The assertion passes because the AST contains no ImportDeclaration with the '@/lib/prisma' source, confirming the prohibited import is removed. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks direct imports; dynamic imports or alternative aliasing schemes (e.g., re-exports) might bypass this static scanner.

<a id="hallazgo-7"></a>
## Hallazgo 7 — Route layer imports prohibited Prisma client

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' and uses it in the GET handler, which is explicitly forbidden by the project's architectural documentation.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing the intended abstraction or service layer.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly accessing the Prisma client.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-8"></a>
## Hallazgo 8 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly forbids this import in the Route layer, and the source code confirms its presence.

**Impacto:** Direct database access from the Route layer bypasses intended abstraction layers, increasing coupling between the API surface and the persistence layer.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer that adheres to the architectural boundaries.

### Verificación probe-008

| Campo | Detalle |
|---|---|
| Condición | The file app/api/executive-summary/route.ts imports the @/lib/prisma database client. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural layering enforces that Route handlers must not import internal database clients directly, delegating persistence logic to service/repository layers instead. |
| Escenarios | Analysis of import declarations in the route file to detect '@/lib/prisma'. |
| Falla si | The check fails because an import statement containing '@/lib/prisma' is present in the AST of the route file. |
| Pasa si | The check passes because the direct import of '@/lib/prisma' has been removed from the route file. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_no_direct_prisma_import_in_route_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Requires static analysis of the source file; does not evaluate runtime behavior.
- Relies on the strict path matching of the import string.

<a id="hallazgo-9"></a>
## Hallazgo 9 — Unauthorized import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' in app/api/daily-book/route.ts, which is explicitly prohibited by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the prisma client.

### Verificación probe-009

| Campo | Detalle |
|---|---|
| Condición | The file app/api/daily-book/route.ts contains an import statement for '@/lib/prisma' |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement requires that API routes do not depend directly on database clients, ensuring service-layer indirection. |
| Escenarios | Scan file imports for '@/lib/prisma' |
| Falla si | The static analysis finds an import declaration matching the database client path, meaning the violation persists. |
| Pasa si | The static analysis confirms that no such import exists, indicating the component has been refactored to use an intermediate service/repository layer. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_no_direct_prisma_import_in_route_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for this specific path; does not enforce the existence of an alternative service layer.

<a id="hallazgo-10"></a>
## Hallazgo 10 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation states that the Route layer is prohibited from importing @/lib/prisma. The source code in app/api/orders/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client, violating the defined architectural boundary.

**Recomendación original:** Refactor the API route to interact with the database through an abstraction layer or service, removing the direct dependency on @/lib/prisma.

### Verificación probe-010

| Campo | Detalle |
|---|---|
| Condición | The file app/api/orders/route.ts imports the database client directly from @/lib/prisma, violating the architectural isolation boundary. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the source code ensures no direct dependency exists between the API route handler and the database client module. |
| Escenarios | Scan the import declarations of the route file for the restricted pattern. |
| Falla si | The check fails because an 'import { prisma } from "@/lib/prisma"' statement is found in the AST, indicating a direct architectural violation. |
| Pasa si | The check passes because the direct import from @/lib/prisma has been replaced by an abstraction layer or service, resulting in no such import statement. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_prohibited_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the import statement; it cannot verify the functionality of the abstraction that replaces it.

<a id="hallazgo-11"></a>
## Hallazgo 11 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting/dashboard/route.ts performs this exact import.

**Impacto:** Direct coupling between the API route layer and the database access layer, violating the intended separation of concerns.

**Recomendación original:** Refactor the API route to interact with a service or domain layer that encapsulates database access, rather than importing the Prisma client directly.

### Verificación probe-011

| Campo | Detalle |
|---|---|
| Condición | The route file app/api/accounting/dashboard/route.ts contains an import statement targeting @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries prohibit the Route layer from importing the database client directly, requiring it to go through a service or domain layer. |
| Escenarios | Scan the AST of the file for any ImportDeclaration where source.value equals '@/lib/prisma'. |
| Falla si | The check fails because an import of '@/lib/prisma' is detected in the source code of the route file. |
| Pasa si | The check passes because the direct import of '@/lib/prisma' has been removed from the route file. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_no_direct_prisma_import_in_route_4` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies direct imports. It does not detect if prisma is re-exported via an allowed layer.

<a id="hallazgo-12"></a>
## Hallazgo 12 — Uncontrollable Date Logic

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'todayIsoUtc' function is called when the 'hasta' query parameter is missing. Because it instantiates 'new Date()' internally, tests cannot simulate different 'today' dates to verify the balance sheet logic for past or future periods.

**Impacto:** Tests are coupled to the wall-clock time of the machine running the test suite.

**Recomendación original:** Refactor 'todayIsoUtc' to accept an optional 'date' parameter or inject a clock provider.

### Verificación probe-012

| Campo | Detalle |
|---|---|
| Condición | The `todayIsoUtc` function exists as a private scope-bound utility without parameterization for clock dependency. |
| Estrategia | `static_ast` |
| Comprueba que | The implementation relies on an implicit `new Date()` call rather than receiving a clock dependency or parameter, making it non-deterministic in testing. |
| Escenarios | Static analysis of the route.ts file |
| Falla si | The check fails because the function `todayIsoUtc` is defined and used within the same file without accepting a Date argument, and contains an unconditional `new Date()` instantiation. |
| Pasa si | The check passes when `todayIsoUtc` is either refactored to accept a Date parameter, or the logic is moved to a service that allows dependency injection, removing the direct `new Date()` dependency from the request handler's default path. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_is_not_hardcoded` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects the presence of the hardcoded dependency, not the architectural maturity of the injected replacement.

<a id="hallazgo-13"></a>
## Hallazgo 13 — Uncontrollable ambient clock and timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component directly instantiates 'new Date()' in its state initializers and uses a hard-coded 'setTimeout' in 'useEffect'. There is no constructor or prop-based injection for a clock or a scheduler, preventing tests from controlling the 'from'/'to' date range or the timing of the 'load' execution.

**Impacto:** Tests cannot simulate different report periods or verify the loading state transitions without relying on the actual system clock and real-time execution.

**Recomendación original:** Refactor the component to accept a 'clock' provider or 'initialDate' props, and replace 'setTimeout' with a testable scheduling mechanism or a direct call if the delay is unnecessary.

### Verificación probe-013

| Campo | Detalle |
|---|---|
| Condición | The component uses local system time (new Date()) to derive 'from' and 'to' dates during initialization, lacking external injection of initial date ranges. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of 'new Date()' constructor calls within top-level scope or state initializers that cannot be overridden by props or context. |
| Escenarios | Static code analysis of the component file to detect instantiation of Date objects as default values for 'from' and 'to' state. |
| Falla si | The assertion fails if the AST contains 'new Date()' expressions used as initializers for 'from' or 'to' state, confirming the component is bound to the system clock. |
| Pasa si | The assertion passes if the component instead consumes a 'clock' object or 'initialDate' prop for its state, effectively decoupling the logic from the ambient execution environment. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_direct_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot determine if a wrapper component is used elsewhere to inject these props; it only detects the lack of seam at the component definition level.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The component uses a bare 'setTimeout' within a 'useEffect' hook for scheduling initialization logic, which is inherently untestable as it relies on real-time execution. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of 'setTimeout' calls inside 'useEffect' hooks which prevent synchronous execution or controlled progression in tests. |
| Escenarios | Scanning the component for 'setTimeout' occurrences inside 'useEffect' callbacks. |
| Falla si | The assertion fails if 'setTimeout' is identified as the mechanism for triggering 'load', proving the scheduling is not via an injectable test-friendly mechanism. |
| Pasa si | The assertion passes if the component is refactored to use a dependency-injected scheduler or executes the load logic directly/awaitably, allowing test-controlled execution. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_set_timeout_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection is based on the presence of the global timer API. False positives may occur if the API is used for non-critical logging, but this remains a controllability smell.

<a id="hallazgo-14"></a>
## Hallazgo 14 — Hard-coded Database Dependency

**Severidad `high`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'GET' function performs database queries using the imported 'prisma' object. Since this object is a singleton/module-level instance, it cannot be swapped for a test-specific database or mock during unit testing.

**Impacto:** Tests require a live database connection, making them slow, stateful, and difficult to isolate.

**Recomendación original:** Inject the database client into the route handler or use a repository pattern to abstract the data access layer.

### Verificación probe-015

| Campo | Detalle |
|---|---|
| Condición | The file 'app/api/balance-sheet/route.ts' contains a direct 'import { prisma } from "@/lib/prisma"' statement which couples the handler to a singleton database client. |
| Estrategia | `static_ast` |
| Comprueba que | A testable architecture should not bind business logic directly to a concrete module-level singleton, as this prevents injection of test-scoped database stubs. |
| Escenarios | Analyzing the source file for imports matching the prisma singleton pattern. |
| Falla si | The test fails because it detects an explicit 'import { prisma }' statement, indicating that the handler is hard-wired to the production database instance. |
| Pasa si | The test passes because the import is absent, implying that the database dependency is now either injected via a factory, passed as an argument, or accessed through a repository interface that allows for mocking. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_singleton_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural pattern (no direct singleton imports) rather than verifying dynamic injection capability.

<a id="hallazgo-15"></a>
## Hallazgo 15 — Direct dependency on API-coupled logic

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component performs product save operations (handleSaveProduct) without an injected service port. This couples the UI component to the concrete implementation of the product service, making it impossible to mock the network boundary at the component level.

**Impacto:** Tests cannot isolate the UI rendering from the backend service, requiring full integration tests or complex global mocking.

**Recomendación original:** Refactor the component to accept a product service instance via props or a context provider, allowing for the injection of a mock service during testing.

### Verificación probe-016

| Campo | Detalle |
|---|---|
| Condición | The component directly invokes global 'fetch' to perform API operations within its state management hooks. |
| Estrategia | `static_ast` |
| Comprueba que | The module uses hardcoded 'fetch' calls within component methods like 'handleSaveProduct' and 'loadData', preventing injection of a service layer. |
| Escenarios | Check for existence of 'fetch' calls within the file. |
| Falla si | The test fails because the component imports or uses the global 'fetch' function, confirming the direct coupling to the network layer. |
| Pasa si | The test passes when 'fetch' is removed and replaced with a call to an injected service or hook-based abstraction that can be mocked. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_direct_fetch_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only flags the usage of 'fetch'; it does not automatically verify the quality of the injected replacement.
- Refactoring the component to use a context-based service or dependency injection hook will result in a passing state.

<a id="hallazgo-16"></a>
## Hallazgo 16 — Uncontrollable ambient clock usage

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The stream generation logic relies on the system's ambient clock via `new Date()`. There is no mechanism to inject a mock clock or provide a fixed reference time, making it impossible to verify stream behavior at specific, reproducible timestamps.

**Impacto:** Verification of time-sensitive stream data is impossible, as the output depends on the non-deterministic wall clock.

**Recomendación original:** Inject a clock provider or pass the current time as an argument to the stream generation logic.

### Verificación probe-017

| Campo | Detalle |
|---|---|
| Condición | The `start` method of the `ReadableStream` within `GET` directly invokes `new Date()` for event metadata. |
| Estrategia | `static_ast` |
| Comprueba que | Detects the absence of an injectable clock or provider, confirming that the code is tightly coupled to the system's global clock. |
| Escenarios | Static analysis of the `GET` handler's `ReadableStream` constructor. |
| Falla si | The test fails because the source code contains an direct instantiation of `new Date()` inside the stream's `start` logic. |
| Pasa si | The test passes because the code has been refactored to accept a clock provider (or a pre-calculated date) as a parameter, removing the direct global reference. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify the heartbeats, only the initial connection event payload logic.
- Static analysis may produce false positives if internal utility wrappers with the same name exist.

<a id="hallazgo-17"></a>
## Hallazgo 17 — Uncontrolled system clock dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The code reads the ambient system clock directly. Because there is no injected clock or time-provider parameter, tests cannot simulate different years to verify the logic for period boundaries, making the behavior non-deterministic relative to the test environment.

**Impacto:** Tests must rely on system-level clock manipulation (e.g., using fake timers or monkeypatching the global Date object) rather than standard dependency injection, which is fragile and non-idiomatic.

**Recomendación original:** Inject a clock service or accept an optional 'year' parameter that defaults to the current year only if not provided, or better, pass the current date as a dependency.

### Verificación probe-018

| Campo | Detalle |
|---|---|
| Condición | The implementation of the accounting periods API directly calls 'new Date().getFullYear()' to determine default parameters. |
| Estrategia | `static_ast` |
| Comprueba que | Detects the presence of an hardcoded, non-injectable dependency on the global system clock. |
| Escenarios | Search the module AST for 'new Date()' constructors that are not explicitly provided via dependency injection. |
| Falla si | The assertion fails because 'new Date().getFullYear()' is detected in the source code, confirming the ambient clock dependency is present. |
| Pasa si | The assertion passes because the code has been refactored to accept the current date/year via a provider or argument, removing the ambient global call. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_no_ambient_clock_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This is a static check; it does not verify how the application consumes the time, only that it is currently hard-linked to the system clock.

<a id="hallazgo-18"></a>
## Hallazgo 18 — Uncontrolled global fetch dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'send' function is defined locally and calls 'fetch' directly. There is no mechanism to inject a custom fetcher or transport, meaning tests cannot isolate the dialog logic from the network layer without global side effects.

**Impacto:** Tests are forced to rely on global environment manipulation (e.g., jest.spyOn(global, 'fetch')) rather than clean dependency injection, making tests brittle and harder to parallelize.

**Recomendación original:** Refactor the dialog components to accept an optional 'fetcher' or 'apiClient' dependency via props, defaulting to the global fetch if not provided.

### Verificación probe-019

| Campo | Detalle |
|---|---|
| Condición | The `ScheduleDialogs.tsx` file defines a private `send` function that captures the global `fetch` scope, making it inaccessible for dependency injection at the component level. |
| Estrategia | `static_ast` |
| Comprueba que | The existence of a hard-coded, module-level `send` function that encapsulates the global `fetch` API creates a static dependency that cannot be substituted without overriding global state. |
| Escenarios | Analyze the source file for the 'send' function definition and its direct calls to 'fetch'. |
| Falla si | The assertion fails because the AST contains a function declaration named 'send' at the module scope that invokes the global 'fetch' identifier within its body, confirming the inability to inject a custom client. |
| Pasa si | The assertion passes because the 'send' function has been removed or replaced by a prop-injected handler (e.g., as part of the component props), meaning the module-level 'fetch' dependency is no longer present. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_schedule_dialogs_no_global_fetch_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies structural adherence to the DI pattern; it does not check the functionality of the injected client.

<a id="hallazgo-19"></a>
## Hallazgo 19 — Uncontrollable Time Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically.

**Impacto:** Tests are coupled to the execution time, leading to brittle test suites that fail when run at different times of the month or year.

**Recomendación original:** Inject a clock provider or accept the current date as a prop.

### Verificación probe-020

| Campo | Detalle |
|---|---|
| Condición | The component initializes state variables 'month' and 'year' using a direct 'new Date()' call instead of accepting time as a dependency. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' within the component body creates an untestable, non-deterministic dependency on the system clock. |
| Escenarios | Static code analysis of the component source |
| Falla si | The check fails because the component source code contains the 'new Date()' constructor call at the top level of the function body, indicating time is pulled rather than pushed. |
| Pasa si | The check passes when the 'new Date()' call is removed and the component instead relies on props or a context-provided date, isolating it from the system clock. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_no_direct_system_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the existence of the direct dependency, not the architectural quality of the replacement.

<a id="hallazgo-20"></a>
## Hallazgo 20 — Hardcoded Environment and Filesystem Dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem.

**Impacto:** The script cannot be tested in a CI/CD pipeline or isolated unit test environment without requiring a live database and filesystem access.

**Recomendación original:** Refactor 'main' to accept a database connection object and an output stream/buffer as arguments instead of constructing them internally.

### Verificación probe-021

| Campo | Detalle |
|---|---|
| Condición | The script 'extract_erp_modules.py' directly calls 'os.environ' and 'Path(...).write_text()' within its primary execution scope rather than delegating these actions to injectable parameters. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should not instantiate its own global/environment environment dependencies or perform terminal I/O via side-effecting methods inside the 'main' logic. The script must accept configuration and output streams as arguments. |
| Escenarios | Static analysis of the AST for usage of 'os.environ' outside of a standard configuration provider or usage of 'Path.write_text' in the main function body. |
| Falla si | The test fails because the script's entry point accesses 'os.environ' directly, preventing environment substitution during testing. |
| Pasa si | The test passes because the script logic has been extracted into a function that accepts an environment mapping and an output buffer/stream as parameters, with no hardcoded references to 'os.environ' or 'Path.write_text' in the top-level execution logic. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_21.py::test_script_dependencies_are_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis assumes the main logic is not obfuscated or dynamically patched at runtime.

<a id="hallazgo-21"></a>
## Hallazgo 21 — Hard-coded dependency on system clock

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way.

**Impacto:** Tests for dashboard reports are forced to rely on global state manipulation or are restricted to testing only the current date.

**Recomendación original:** Refactor 'getPresetRange' to accept an optional 'now' parameter (a Date object or timestamp) that defaults to 'new Date()' if not provided.

### Verificación probe-022

| Campo | Detalle |
|---|---|
| Condición | The function 'getPresetRange' is strictly bound to the system clock via 'new Date()' without an override parameter. |
| Estrategia | `static_ast` |
| Comprueba que | A testable function should accept an optional 'now' parameter of type Date or timestamp to calculate dates relative to a specific point in time, instead of relying on the ambient execution environment. |
| Escenarios | Verify function signature has an optional parameter for the current date. |
| Falla si | The assertion fails because the TypeScript signature of 'getPresetRange' contains only the 'preset' parameter, forcing it to instantiate 'new Date()' internally. |
| Pasa si | The assertion passes because the TypeScript signature of 'getPresetRange' is updated to include an optional second parameter (e.g., 'now?: Date'), allowing callers to inject a deterministic date for testing purposes. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_22.test.tsx::test_get_preset_range_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an API change to improve testability. It does not forbid the usage of 'new Date()' internally as a default value if the parameter is missing.

<a id="hallazgo-22"></a>
## Hallazgo 22 — Hard-coded threading primitives in ModelState

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación probe-023

| Campo | Detalle |
|---|---|
| Condición | The ModelState class hardcodes threading.Lock instantiation in its __init__ method without allowing external injection or dependency replacement. |
| Estrategia | `static_ast` |
| Comprueba que | Testing for the absence of configurable concurrency primitives; checks if ModelState accepts a lock instance via its constructor to allow non-blocking or mock-driven testing. |
| Escenarios | Verify ModelState __init__ signature does not accept a 'lock' argument. |
| Falla si | The check fails because the __init__ method exclusively instantiates 'threading.Lock()', creating a rigid dependency that cannot be substituted in test environments. |
| Pasa si | The check passes when the constructor is updated to accept an optional dependency, enabling the injection of alternative locking mechanisms or mocks during test execution. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_23.py::test_model_state_lacks_concurrency_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only confirms the signature lacks the seam, not that the injected lock is correctly used.

<a id="hallazgo-23"></a>
## Hallazgo 23 — Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación probe-024

| Campo | Detalle |
|---|---|
| Condición | Direct instantiation of the system clock (new Date()) inside `executeTransformation` and `registerTransformation` |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' suggests an immutable dependency on the system clock, preventing deterministic testing of historical or future-dated records. |
| Escenarios | Check for 'new Date()' expressions within the target file |
| Falla si | The test scans the AST of 'executeTransformation' and 'registerTransformation' and finds a 'NewExpression' call to 'Date'. The test fails because the function cannot accept an injected date. |
| Pasa si | The test passes because 'new Date()' is absent, having been replaced by a configuration parameter or clock provider that allows controlled dates. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_24.test.tsx::test_transformation_no_hardcoded_date` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This is a static check; it does not verify runtime behavior but confirms the absence of the architectural flaw.

<a id="hallazgo-24"></a>
## Hallazgo 24 — Uncontrollable heartbeat timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación probe-025

| Campo | Detalle |
|---|---|
| Condición | Direct usage of global setInterval to trigger heartbeat events within the ReadableStream start method. |
| Estrategia | `static_ast` |
| Comprueba que | The code uses global setInterval rather than an injected timer interface, preventing external control of heartbeat timing. |
| Escenarios | Static analysis of the GET function body searching for 'setInterval' invocations. |
| Falla si | The test fails because an AST traversal finds a call to `setInterval` within the `start` method of the `ReadableStream` constructor. |
| Pasa si | The test passes because the heartbeat logic is delegated to an injected scheduler or timer factory, removing the hard-coded `setInterval` call from the route handler. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_25.test.tsx::test_no_hardcoded_set_interval` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects the presence of the problematic pattern; does not enforce a specific DI design pattern.

<a id="hallazgo-25"></a>
## Hallazgo 25 — Uninjectable HTTP client

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance.

**Impacto:** Testing network failure scenarios requires complex transport-level mocking rather than simple client substitution.

**Recomendación original:** Allow the injection of an httpx.Client instance or a factory for the client in the constructor.

### Verificación probe-026

| Campo | Detalle |
|---|---|
| Condición | The GeminiHttpClient and GroqHttpClient classes instantiate httpx.Client within their constructor rather than accepting an injected instance. |
| Estrategia | `static_ast` |
| Comprueba que | Testing controllability requires that network clients be injectable so that responders can be mocked or swapped without side effects or complex transport-level monkeypatching. |
| Escenarios | Check constructor implementation for hardcoded httpx.Client instantiation. |
| Falla si | The test scans the class source code; if it finds an assignment to `self._client` that invokes `httpx.Client(...)` directly, it asserts failure, confirming the absence of dependency injection for the client itself. |
| Pasa si | The test passes if the constructor accepts an optional `client` parameter and uses it directly, proving that the client dependency is decoupled from the concrete implementation. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_26.py::test_http_client_constructor_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may be sensitive to minor formatting changes in the source code.
- Does not verify if the injected client satisfies the interface contract.

<a id="hallazgo-26"></a>
## Hallazgo 26 — Hard-coded filesystem and environment dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación probe-027

| Campo | Detalle |
|---|---|
| Condición | The TransformersEngine directly accesses local filesystem paths using Path.read_text on a hardcoded attribute. |
| Estrategia | `static_ast` |
| Comprueba que | Direct usage of pathlib.Path within the class implementation indicates a lack of a filesystem port or abstraction layer, preventing dependency injection of mock filesystems. |
| Escenarios | Analyze source code of TransformersEngine.load for Path usage. |
| Falla si | The assertion fails because 'Path(' or '.read_text()' is detected in the method body, indicating a direct dependency on the local OS filesystem. |
| Pasa si | The assertion passes because filesystem access is delegated to an injected interface/protocol, rendering no direct pathlib calls in the engine logic. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_27.py::test_engine_has_no_direct_filesystem_access` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis detects the presence of Path/read_text but cannot confirm the quality of the abstraction if one is partially implemented.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | The TransformersEngine mutates os.environ globally inside the load method. |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coding os.environ updates inside the execution flow creates side effects that affect the entire process, preventing isolated test execution. |
| Escenarios | Scan the load method for 'os.environ' assignments. |
| Falla si | The assertion fails because 'os.environ' is modified within the scope of the TransformersEngine.load method, indicating a global side-effect. |
| Pasa si | The assertion passes because the configuration is handled via settings objects or parameters rather than modifying the environment dictionary directly. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_28.py::test_the_transformersengine_mutates_os_environ_global_28` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent code elsewhere from reading the environment, only checks the direct mutation of it.

<a id="hallazgo-27"></a>
## Hallazgo 27 — Uncontrollable retry delay

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic.

**Impacto:** Tests for retry behavior are forced to wait for real-time delays, increasing test suite execution time.

**Recomendación original:** Inject a sleeper or clock abstraction into the retry logic to allow tests to advance time or skip delays.

### Verificación probe-029

| Campo | Detalle |
|---|---|
| Condición | The _post_with_retry function uses a hard-coded time.sleep call instead of an injectable time-advancement mechanism. |
| Estrategia | `dynamic_mock` |
| Comprueba que | The retry mechanism must not rely on the global time module, allowing tests to replace the sleep function with a no-op or a capture mechanism. |
| Escenarios | Mocking time.sleep and verifying it is called during a simulated transient failure. |
| Falla si | The test fails because the retry mechanism calls the real time.sleep, causing the test suite to pause for the hard-coded duration instead of executing immediately. |
| Pasa si | The test passes because the retry mechanism uses a dependency-injected sleeper or clock, allowing the test to verify retry behavior without any real-time delay. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_29.py::test_retry_logic_uses_injectable_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check assumes the presence of a mockable interface for the retry delay; if a different DI pattern is used, this may require adjustment.

<a id="hallazgo-28"></a>
## Hallazgo 28 — Hard-coded Network Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts).

**Impacto:** Requires complex network-level mocking (e.g., MSW) rather than simple unit-level dependency substitution.

**Recomendación original:** Extract the fetch logic into a service or repository and inject it as a dependency.

### Verificación probe-030

| Campo | Detalle |
|---|---|
| Condición | The component directly invokes global 'fetch' to communicate with /api/accounting-periods rather than consuming an injected repository or client service. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a top-level or internal fetch call tied to a specific URL path prevents dependency injection and decoupling from the network layer. |
| Escenarios | Scan the component source code to ensure that no API client or repository interface is being used for data fetching. |
| Falla si | The assertion fails because the AST contains direct references to global 'fetch' within the component's internal methods (fetchPeriods, handleCreate) instead of calling a collaborator. |
| Pasa si | The assertion passes when the component is modified to accept a data-fetching service as a prop or context, removing the hard-coded global 'fetch' references from the component logic. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_30.test.tsx::test_accounting_periods_page_has_no_hardcoded_fetch` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the presence of the hard-coded dependency but cannot enforce a specific alternative implementation strategy like context providers or repository patterns.

<a id="hallazgo-29"></a>
## Hallazgo 29 — Direct dependency on httpx and time.sleep

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance.

**Impacto:** Tests must rely on network access or monkeypatching to verify retry logic, making tests slow and brittle.

**Recomendación original:** Inject an HTTP client interface and a clock/sleeper interface into the client classes.

### Verificación probe-031

| Campo | Detalle |
|---|---|
| Condición | Direct call to time.sleep in _post_with_retry blocks execution and cannot be mocked without patching the global module. |
| Estrategia | `static_ast` |
| Comprueba que | The function _post_with_retry should accept an optional sleeper interface or use an injected delay mechanism instead of calling time.sleep directly. |
| Escenarios | Check for the presence of 'time.sleep' string within the source code of the function _post_with_retry. |
| Falla si | The assertion fails because the AST contains a direct call to 'time.sleep', indicating hard-coded dependency. |
| Pasa si | The assertion passes because 'time.sleep' is no longer invoked directly; the component likely uses an injected clock or a delegate. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_31.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- This check is sensitive to implementation details and may flag usage if aliased or imported differently; assumes standard 'time.sleep' usage.

<a id="hallazgo-30"></a>
## Hallazgo 30 — Hard-coded environment and filesystem dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación probe-032

| Campo | Detalle |
|---|---|
| Condición | The load() method mutates os.environ directly, affecting global process state. |
| Estrategia | `static_ast` |
| Comprueba que | Direct modification of the os.environ dictionary is a global side effect that prevents parallel test execution. |
| Escenarios | Check for assignments to os.environ keys within the load method. |
| Falla si | The test fails because the AST reveals direct assignment statements (e.g., os.environ['HF_HUB_OFFLINE'] = '1') inside the load() method. |
| Pasa si | The test passes because the method either receives configuration via dependency injection or the environment is managed outside the load() lifecycle, removing the hard-coded global assignments. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_32.py::test_transformers_engine_no_global_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Only detects direct assignments to os.environ; does not detect indirect mutations through sub-processes or library APIs.

### Verificación probe-033

| Campo | Detalle |
|---|---|
| Condición | The load() method uses hard-coded Path objects to access the filesystem for configuration files. |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coded Path usage makes the class dependent on the local physical filesystem, hindering unit testing without disk access. |
| Escenarios | Check for Path instantiation or .read_text() calls within the load method. |
| Falla si | The test fails because the AST contains direct instantiation of 'Path(self._settings.adapter_dir)' and calls to '.read_text()', which mandates real filesystem access. |
| Pasa si | The test passes because the component uses a provided abstraction (e.g., a filesystem gateway or IO interface) instead of performing direct Path operations, allowing for mock data injection. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_33.py::test_transformers_engine_decoupled_filesystem_access` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection relies on the presence of the 'Path' type usage within the load method body.

<a id="hallazgo-31"></a>
## Hallazgo 31 — Direct use of uncontrolled time and timer dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite.

**Impacto:** Tests for the realtime stream are forced to rely on real-time execution, making them slow, flaky, and unable to verify specific heartbeat logic or timestamp behavior deterministically.

**Recomendación original:** Introduce a timer/clock abstraction (e.g., a Clock interface) that can be injected into the route handler or the hub, allowing tests to provide a virtual clock or a mock timer.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-32"></a>
## Hallazgo 32 — Direct dependency on system clock via new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object.

**Impacto:** Tests cannot reliably assert the behavior of the component for specific date ranges because the initial state is coupled to the execution time of the test.

**Recomendación original:** Refactor the component to accept a clock provider or pass the initial dates as props from a parent component that manages the time context.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

## Cómo interpretar el conjunto

| Código de salida | Significado |
|---|---|
| `0` | Ninguna violación observada en las pruebas ejecutadas (no implica conformidad total). |
| `1` | Al menos una violación detectada; ver `results/report.json`. |
| `2` | Error de entorno/ejecución o ninguna verificación pudo confirmarse. |

## Ejecutar sobre otro commit

Descomprima esta suite en la raíz del repositorio y ejecute `.tallercito/run.sh` (o `.tallercito\run.bat`). La suite no invoca ningún LLM; funciona con `uv` y pytest sobre cualquier commit del mismo repositorio. Si una prueba deja de ejecutarse tras un refactor, repórtela como verificación inválida u obsoleta, no como corrección confirmada.

## Regenerar la suite

```bash
uv run python -m server.agents.testability_probe.cli generate \
  --findings <artifacts/test-isolation-*.json> \
  --repo <ruta/al/repositorio> \
  --output <directorio de salida>
```

## Limitaciones declaradas

- finding 048c42df-1e95-5fe2-a765-5448b9ff03e8: no embedded evidence records; the agent will rely on components and ids only.
- finding 05d00f01-702a-5471-810f-bfec0a5684e0: no embedded evidence records; the agent will rely on components and ids only.
- finding 0e9cdece-c5df-5909-a428-9967c3649cbf: no embedded evidence records; the agent will rely on components and ids only.
- finding 30ec4048-ca91-5480-b743-19f3b0e1be59: no embedded evidence records; the agent will rely on components and ids only.
- finding 36ef754a-bcfc-566b-ad5c-396ab709fd2e: no embedded evidence records; the agent will rely on components and ids only.
- finding 68410e01-ab41-5454-a4b6-b8c51fd8067f: no embedded evidence records; the agent will rely on components and ids only.
- finding 79153b3d-2b27-5d64-8cbc-3a2b16136b04: no embedded evidence records; the agent will rely on components and ids only.
- finding 95f29391-1da6-5d71-a3e1-aaa2bc43bf00: no embedded evidence records; the agent will rely on components and ids only.
- finding aa0c0fd3-cf6f-558c-8489-206f250f1b5e: no embedded evidence records; the agent will rely on components and ids only.
- finding d2329243-7ead-5b6c-a710-f7afdc9a54a7: no embedded evidence records; the agent will rely on components and ids only.
- finding da382520-8739-5a54-95d5-2ace59ade95c: no embedded evidence records; the agent will rely on components and ids only.
- finding 0b28531c-db24-5a38-bd04-0c9c8f2ad2bf: no embedded evidence records; the agent will rely on components and ids only.
- finding 1139f919-9efe-59e3-b65b-e5dc975ac79f: no embedded evidence records; the agent will rely on components and ids only.
- finding 19cb3766-4fa2-5d01-a4d6-5807e52e0412: no embedded evidence records; the agent will rely on components and ids only.
- finding 244fd479-3b73-5f07-861e-d4640c59b771: no embedded evidence records; the agent will rely on components and ids only.
- finding 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f: no embedded evidence records; the agent will rely on components and ids only.
- finding 5e52c6b6-7372-53af-9d60-faec9406833b: no embedded evidence records; the agent will rely on components and ids only.
- finding 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5: no embedded evidence records; the agent will rely on components and ids only.
- finding 7dc9e7c2-cd7b-53aa-92ab-37ef8b83296b: no embedded evidence records; the agent will rely on components and ids only.
- finding adc77723-ccde-5cbd-984e-30f8a0b2aaf7: no embedded evidence records; the agent will rely on components and ids only.
- finding b645d244-846f-5525-978c-74420ad55905: no embedded evidence records; the agent will rely on components and ids only.
- finding bb8e0cc9-6982-5416-8247-2513d915b8af: no embedded evidence records; the agent will rely on components and ids only.
- finding bdf7c55c-947c-5536-9d43-e047e32a3184: no embedded evidence records; the agent will rely on components and ids only.
- finding cea55745-41c9-5f06-8eff-3338bf4eced1: no embedded evidence records; the agent will rely on components and ids only.
- finding def21daa-2f49-5a8b-baf1-942bb6639f67: no embedded evidence records; the agent will rely on components and ids only.
- finding e8a17931-ab81-5fda-9165-af9176f5f40b: no embedded evidence records; the agent will rely on components and ids only.
- finding eab17b12-52d6-592e-b4e5-728cd8f89759: no embedded evidence records; the agent will rely on components and ids only.
- finding f09adba5-be68-55a3-a575-4d711e2d5092: no embedded evidence records; the agent will rely on components and ids only.
- finding 2dfbfa8c-bbc8-5409-8531-2d196fa01b69: no embedded evidence records; the agent will rely on components and ids only.
- finding b06c9b34-f049-5d85-bbcc-9bb056a93fe0: no embedded evidence records; the agent will rely on components and ids only.
- finding da735c1f-0928-5eff-9b0b-94c7876cc593: no embedded evidence records; the agent will rely on components and ids only.
- finding e14e7f51-db12-555f-b142-32b2a4f5a24d: no embedded evidence records; the agent will rely on components and ids only.
- Checkout HEAD (29e94058ab4d4f3d48778b761241f3d986e1b1b5) does not match the audited commit (b516646312b44b24c42b608fa9d379922b34ee08); the suite is still usable for checking corrections, but it is not validated against the original version.
- probe-007: generation failed (ReadError: ).
- probe-034: LLM budget exhausted during generation: Model-call cap (160) reached.
- probe-035: generation skipped (LLM budget exhausted).
- Test execution is disabled; results were not validated in this generation run.
- probe-031: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-032: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-007, probe-034, probe-035
