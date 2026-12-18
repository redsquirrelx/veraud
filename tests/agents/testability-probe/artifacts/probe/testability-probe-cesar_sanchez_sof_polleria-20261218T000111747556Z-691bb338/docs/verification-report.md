# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-18T00:01:11+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-691bb338` — generador `testability-probe-0.1` |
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
| Condición | The file app/api/journal-entries/route.ts imports the prisma instance from @/lib/prisma, violating the architectural boundary layer constraint. |
| Estrategia | `static_ast` |
| Comprueba que | Ensure that the Route layer (app/api/...) does not contain direct imports from the persistence layer (@/lib/prisma). |
| Escenarios | Parse the AST of app/api/journal-entries/route.ts and identify all import declarations. |
| Falla si | The test fails because the AST contains an ImportDeclaration targeting '@/lib/prisma', confirming the prohibited dependency exists. |
| Pasa si | The test passes because no ImportDeclaration or dynamic require statement targeting '@/lib/prisma' is found in the AST of the target file. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on static source analysis and assumes standard ESM import syntax as observed in the file.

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
| Condición | The file app/api/cash-flow-statement/route.ts contains an import statement that directly references the path @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundary by forbidding direct coupling between API route handlers and the persistence layer (Prisma client). |
| Escenarios | Scanning the route file for import declarations matching @/lib/prisma. |
| Falla si | The assertion fails because the Abstract Syntax Tree (AST) of the route file contains an ImportDeclaration node with the value '@/lib/prisma', confirming the dependency violation. |
| Pasa si | The assertion passes because the static analysis finds no import declarations referencing '@/lib/prisma', indicating the route layer is decoupled from the direct database client. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_route_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only detects direct imports of the forbidden path and does not prevent transitive dependencies if they were somehow proxied.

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
| Condición | The file app/api/accounts/route.ts contains an 'import { prisma } from "@/lib/prisma"' statement. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by preventing the Route layer from direct database coupling. |
| Escenarios | Read app/api/accounts/route.ts source file and check for forbidden import path. |
| Falla si | The check FAILS because the source file contains an explicit import of @/lib/prisma, confirming the prohibited coupling exists. |
| Pasa si | The check PASSES because the import statement has been removed and replaced with an abstraction layer dependency, adhering to architectural boundaries. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_api_route_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on exact import string matching; it will not detect aliases or dynamic imports if they were to exist.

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
| Condición | The file app/api/journal-entries/[id]/route.ts imports the Prisma client directly from @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the route file's AST must not contain an ImportDeclaration where the source value is '@/lib/prisma'. |
| Escenarios | Check imports in app/api/journal-entries/[id]/route.ts during build/test pipeline |
| Falla si | The oracle fails because an AST search for 'import { ... } from "@/lib/prisma"' returns a match in the route file, confirming forbidden coupling. |
| Pasa si | The oracle passes because the import statement has been removed or replaced with an abstraction, resulting in no matches for the forbidden path. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects imports matching the specific alias path; does not detect indirect imports or Prisma access via other routes.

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
| Comprueba que | Enforcement of architectural boundary between the Route layer and the Persistence layer. |
| Escenarios | Static analysis of imports in route.ts |
| Falla si | The test fails because it finds a 'from "@/lib/prisma"' import declaration in the file's AST, confirming direct coupling. |
| Pasa si | The test passes because no import statement matching '@/lib/prisma' is present in the file's AST, indicating compliance with the service-oriented architectural constraint. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for this specific file; does not analyze if Prisma is transitively accessed through other non-service modules.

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
| Condición | The file 'app/api/journal-entries/accounts/route.ts' must not import from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement prevents direct leakage of persistence layer details into API route handlers. |
| Escenarios | Parse the AST of the target route file and verify no import declaration points to '@/lib/prisma'. |
| Falla si | The test fails because the AST contains an import statement where the source string matches '@/lib/prisma', confirming the architectural violation. |
| Pasa si | The test passes because no import declaration in the file targets the prohibited persistence module path. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if an alternative abstraction is used, only that the direct prohibited dependency is removed.

<a id="hallazgo-7"></a>
## Hallazgo 7 — Route layer imports prohibited Prisma client

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' and uses it in the GET handler, which is explicitly forbidden by the project's architectural documentation.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing the intended abstraction or service layer.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly accessing the Prisma client.

### Verificación probe-007

| Campo | Detalle |
|---|---|
| Condición | The file app/api/leaves/route.ts imports the '@lib/prisma' module, violating the architectural isolation boundary. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces that the API layer communicates only through service/domain abstractions, preventing direct database access dependencies. |
| Escenarios | Check imports in app/api/leaves/route.ts for the presence of '@/lib/prisma' |
| Falla si | The assertion fails when the AST analysis finds an ImportDeclaration statement pointing to '@/lib/prisma' inside the route file. |
| Pasa si | The assertion passes when no ImportDeclaration or Require statement targeting '@/lib/prisma' is present in the file's AST. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_api_route_no_direct_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent indirect imports if the prisma client is re-exported from an allowed service layer module.
- Requires static analysis of TypeScript source code.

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
| Condición | The file app/api/executive-summary/route.ts contains an import statement referencing @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundary by ensuring database client access is not imported directly into the API route file. |
| Escenarios | Check imports in app/api/executive-summary/route.ts |
| Falla si | The static analysis finds an import declaration for '@/lib/prisma' within the file, failing the check. |
| Pasa si | The import statement is removed from the file, allowing the static analysis to pass. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_route_layer_does_not_import_prisma_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only covers the file specified; does not prevent other files from violating the boundary unless applied broadly.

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
| Condición | The file 'app/api/daily-book/route.ts' contains an import declaration for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces strict architectural layering by ensuring API routes do not directly couple with database clients. |
| Escenarios | Check imports in app/api/daily-book/route.ts |
| Falla si | The static analysis finds an 'import { prisma } from "@/lib/prisma"' statement in the AST, failing the assertion. |
| Pasa si | The import statement for '@/lib/prisma' is absent or replaced by an allowed service/repository import, causing the assertion to pass. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_route_layer_no_direct_prisma_access` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the replacement service correctly implements business logic.
- Static check relies on path-based import matching.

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
| Condición | The file app/api/orders/route.ts directly imports @/lib/prisma, which violates the architectural constraint against direct database access in the Route layer. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of imports in the target file to ensure the prisma client is not directly imported. |
| Escenarios | Scan the AST of the file for any 'import' statement where the source matches '@/lib/prisma'. |
| Falla si | The check fails because an import statement containing '@/lib/prisma' is found within the AST of app/api/orders/route.ts. |
| Pasa si | The check passes because no 'import' node in the AST resolves to the prohibited path '@/lib/prisma'. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for direct ES module imports. Does not detect dynamic require() calls or indirect dependency injection via globals.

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
| Condición | The file app/api/accounting/dashboard/route.ts contains an import statement for @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural constraint validation: The route layer must communicate with the data layer only via service or domain abstractions, not by directly invoking the Prisma client instance. |
| Escenarios | Check AST of app/api/accounting/dashboard/route.ts for any ImportDeclaration or ImportExpression matching '@/lib/prisma' |
| Falla si | The test fails because it finds an import declaration matching '@/lib/prisma' inside the route file, confirming the violation of the architectural boundary. |
| Pasa si | The test passes because the import of '@/lib/prisma' is absent or removed, and the route interacts only with authorized service layer modules. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_no_prisma_import_in_route_layer` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only verifies the existence of the import statement; it does not verify that the refactored solution is actually correct or functional.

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
| Condición | The `todayIsoUtc` helper function relies on a global `new Date()` instantiation and cannot be controlled via parameters. |
| Estrategia | `static_ast` |
| Comprueba que | The code must permit an external clock or date source injection, ensuring the logic is not bound to the execution-time wall-clock. |
| Escenarios | Static inspection for absence of parameter in `todayIsoUtc` |
| Falla si | The oracle fails because `todayIsoUtc` is a parameterless function explicitly calling `new Date()`, making it impossible to inject a test-time date. |
| Pasa si | The oracle passes because `todayIsoUtc` (or the downstream calling logic) has been refactored to accept a date provider or parameter, allowing deterministic testing of past/future dates. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_is_controllable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis verifies the interface design, not the behavior of the date injection itself.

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
| Condición | The component imports and invokes 'new Date()' in top-level functions instead of relying on injectable providers. |
| Estrategia | `static_ast` |
| Comprueba que | Top-level instantiation of 'new Date()' creates implicit dependencies on the system clock that cannot be swapped in tests. |
| Escenarios | Search for 'new Date()' constructors in global or module scope of the component file. |
| Falla si | The assertion fails because the AST scan finds 'new Date()' invocations within the module, confirming reliance on ambient environment state. |
| Pasa si | The assertion passes because the component has been refactored to use a clock provider or dependency injection, removing direct 'new Date()' instantiation from the module scope. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_ambient_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct instantiation; does not verify the architectural quality of the replacement.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The component uses 'setTimeout' directly within 'useEffect' for asynchronous orchestration. |
| Estrategia | `static_ast` |
| Comprueba que | Direct use of 'setTimeout' binds the component to real-time execution, preventing test environments from controlling or fast-forwarding asynchronous loading state. |
| Escenarios | Check for the presence of 'setTimeout' in the 'useEffect' hooks. |
| Falla si | The assertion fails because 'setTimeout' is found in the component body, indicating an uncontrollable async boundary. |
| Pasa si | The assertion passes because the component has been refactored to remove hardcoded 'setTimeout' in favor of an injected scheduler or immediate execution, allowing tests to manipulate the timing. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_no_uncontrolled_set_timeout` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection is based on presence; assumes all 'setTimeout' uses in this context are for uncontrolled delays.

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
| Condición | The file imports the 'prisma' singleton from '@/lib/prisma' instead of receiving an injected client. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces that the module does not rely on a globally instantiated database client that precludes test isolation. |
| Escenarios | Check for presence of 'import { prisma } from "@/lib/prisma"'. |
| Falla si | The assertion fails because the AST contains a static import declaration for the global 'prisma' instance, confirming the dependency is hard-coded. |
| Pasa si | The assertion passes because the import is absent, implying the dependency is injected through an exported handler factory or a passed context, allowing test-time substitution. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check identifies the violation via static analysis and cannot confirm the architectural quality of the replacement DI mechanism.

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
| Condición | The component directly invokes global 'fetch' to perform domain operations instead of consuming a dependency-injected product service. |
| Estrategia | `static_ast` |
| Comprueba que | Component implementation uses 'fetch' internally within event handlers like 'handleSaveProduct' and 'loadData', preventing external orchestration or mocking of the network boundary. |
| Escenarios | Verify presence of global fetch calls within the module |
| Falla si | The assertion fails because global 'fetch' usage is detected within component methods (e.g., inside 'handleSaveProduct'), indicating a hard-coded dependency on the environment/network. |
| Pasa si | The assertion passes when the component signature is refactored to accept a service interface (or the component is wrapped in a provider) and global 'fetch' is removed in favor of calling dependency-injected methods. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_component_lacks_injected_service_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis detects the presence of the network call but cannot distinguish between 'fetch' and a potential wrapper if they are both global.
- Does not verify the specific design of the replacement service interface.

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
| Condición | The `start` method in the `ReadableStream` within `app/api/realtime/route.ts` contains direct references to `new Date()` or `Date.now()` which cannot be substituted by the caller. |
| Estrategia | `static_ast` |
| Comprueba que | The code uses global `Date` directly instead of a test-controllable time provider, which is identifiable via AST inspection of the `start` function scope. |
| Escenarios | Static analysis of the route.ts file looking for unmasked usage of Date constructor or Date.now() within the ReadableStream start block. |
| Falla si | The test fails because the AST contains 'new Date()' or 'Date.now()' expressions inside the ReadableStream's start callback, confirming the component is coupled to the system wall clock. |
| Pasa si | The test passes because those calls are either removed or replaced by a parameter/provider that can be injected, indicating the component is no longer dependent on the global clock. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_in_stream` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may flag benign uses of Date if they exist outside the stream context; this check is scoped to the stream logic.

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
| Condición | The GET handler directly calls 'new Date().getFullYear()' to determine the default year parameter. |
| Estrategia | `static_ast` |
| Comprueba que | The code uses a hardcoded dependency on the system clock rather than injecting a time provider or accepting an explicit parameter. |
| Escenarios | Scan the source code for the presence of the 'new Date().getFullYear()' expression within the GET function body. |
| Falla si | The assertion fails because an AST node matches the pattern for direct global Date usage, indicating a lack of time-dependency injection. |
| Pasa si | The assertion passes because the direct 'new Date().getFullYear()' call has been removed in favor of a parameter, environment variable, or service injection. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_uncontrolled_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is static and confirms existence of the dependency; it does not verify how other modules might mitigate it.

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
| Condición | The component contains an hard-coded 'send' function at the module scope that invokes the global 'fetch' API directly. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a private, module-scoped 'send' function prevents injection and couples the component to the global browser network environment. |
| Escenarios | Checking for the definition and usage of 'send' inside the component file. |
| Falla si | The assertion fails because an AST lookup confirms the 'send' function exists and invokes the global 'fetch', confirming the lack of an injectable dependency seam. |
| Pasa si | The assertion passes because the 'send' logic has been moved to a prop or external service, removing the tight coupling and allowing for mock implementation injection. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_no_module_level_send_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the current design; it does not verify how a future injected implementation is handled, only that the hard-coded dependency is removed.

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
| Condición | The component uses 'new Date()' to set initial state values, preventing time manipulation during tests. |
| Estrategia | `static_ast` |
| Comprueba que | Direct usage of the global Date constructor makes the component's fiscal period initialization dependent on the system clock. |
| Escenarios | Check if the module scope or render function calls new Date() |
| Falla si | The test fails because the AST inspection detects a 'new Date()' instantiation in the component source, confirming the lack of a time abstraction/seam. |
| Pasa si | The test passes because 'new Date()' is replaced by a passed-in clock provider or prop, making the module's behavior deterministic. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_no_ambient_date_instantiation_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may flag other legitimate uses of Date, but in this specific React component, it is used for local state initializers which are the target.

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
| Condición | The script uses global os.environ and sys.argv directly inside the module-level execution flow or main function. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should accept configuration via dependency injection (arguments) rather than relying on global state (os.environ, sys.argv). |
| Escenarios | Static inspection of the script's entry point and reliance on global environment state. |
| Falla si | The test fails if the script's main execution path (or global scope) performs direct calls to os.environ.get or accesses sys.argv[1] for configuration or output paths instead of accepting them as function arguments. |
| Pasa si | The test passes if the script refactors its main logic into a function that receives database credentials and output paths as parameters, moving os.environ and sys.argv access to a thin shell that calls that function. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_21.py::test_script_dependencies_decoupled` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis checks for the presence of global calls; it does not guarantee the logic is perfectly decoupled, but flags the structural violation.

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
| Condición | The function getPresetRange constructs 'new Date()' internally without an option to pass a custom reference date. |
| Estrategia | `static_ast` |
| Comprueba que | The function signature of getPresetRange should accept an optional Date parameter to override the ambient system clock. |
| Escenarios | Inspect the parameter list of getPresetRange. |
| Falla si | The assertion fails because getPresetRange has a fixed arity of one (the preset string), indicating it does not accept a clock/date override, forcing reliance on global system time. |
| Pasa si | The assertion passes because the signature is updated to accept an optional second argument (e.g., 'now?: Date'), which allows callers to inject a deterministic time for testing. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_22.test.tsx::test_get_preset_range_signature_allows_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks the function signature; does not enforce the internal implementation of the injection.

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
| Condición | The ModelState class hard-codes threading.Lock and does not allow external injection of synchronization primitives or thread-like factories. |
| Estrategia | `static_ast` |
| Comprueba que | The constructor of ModelState initializes 'self.generation_lock' as 'threading.Lock()' directly instead of accepting a lock-like object or factory through parameters. |
| Escenarios | Static inspection of the ModelState.__init__ method. |
| Falla si | The test fails because the AST reveals a direct instantiation of threading.Lock inside __init__, preventing a test-provided mock object from being used. |
| Pasa si | The test passes because the __init__ method has been refactored to accept an optional 'lock' parameter (defaulting to threading.Lock() if None), enabling dependency injection. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_23.py::test_model_state_concurrency_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Only checks for hard-coding in the constructor; does not verify if the injection mechanism is fully functional or compatible with all required threading methods.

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
| Condición | The function `executeTransformation` relies on a hardcoded `new Date()` within the Prisma transaction instead of an injected clock or an optional parameter. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `new Date()` within the `executeTransformation` body, which is not provided as an argument, confirms the inability to control the transformation date during testing. |
| Escenarios | Search the AST of `executeTransformation` for `new Date()` expressions that are not derived from function arguments. |
| Falla si | The assertion fails because an AST traversal identifies a `new Date()` call inside the `executeTransformation` transaction block that is strictly local and cannot be overridden by the caller. |
| Pasa si | The assertion passes because the `new Date()` call is removed or replaced with an argument-supplied `date` (e.g., `date ?? new Date()`), allowing callers to provide a fixed timestamp. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_24.test.tsx::test_transformation_time_dependency_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis can only verify the syntactic presence of the hardcoded call, not the runtime behavior.
- Requires access to the source file; check assumes valid TypeScript AST.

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
| Condición | The `GET` request handler in `app/api/realtime/route.ts` calls `setInterval` directly to manage heartbeat intervals. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a direct `setInterval` call prevents injection of a mockable scheduler, forcing reliance on real-time execution in tests. |
| Escenarios | Scan the source file for expressions involving `setInterval` within the `start` function scope. |
| Falla si | The oracle finds an explicit call to `setInterval` inside the `ReadableStream` constructor. This fails because the heartbeat logic is hard-wired to the global timer, making it impossible to control in a deterministic test environment. |
| Pasa si | The oracle finds that the code uses an injected timer factory or scheduler (e.g., passed via context or registry) instead of the global `setInterval`. It passes because the heartbeat logic is now decoupled from the node/browser global event loop. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_25.test.tsx::test_no_hardcoded_set_interval` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot guarantee the replacement is a 'good' scheduler, only that the direct coupling to the global timer is removed.
- False negatives may occur if the implementation uses dynamic property access (e.g., `global['set' + 'Interval']`) which is rare in this context.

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
| Condición | GeminiHttpClient hardcodes its own httpx.Client instance in the constructor, preventing full client substitution. |
| Estrategia | `static_ast` |
| Comprueba que | The client constructor should accept an optional `httpx.Client` instance to allow dependency injection of mocked clients. |
| Escenarios | Analyze the __init__ method of GeminiHttpClient to verify if it accepts an optional 'client' or 'http_client' parameter instead of exclusively creating one internally. |
| Falla si | The assertion fails because the AST shows the __init__ method unconditionally instantiates 'httpx.Client()' within its body without allowing an injected alternative. |
| Pasa si | The assertion passes because the constructor signature includes an optional parameter for the client, allowing the caller to pass a pre-configured or mock instance. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_26.py::test_gemini_http_client_allows_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only verifies the presence of an injection seam in the constructor signature; it does not enforce the specific DI framework or usage style.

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
| Condición | The load method uses pathlib.Path directly on the filesystem instead of an injected abstraction. |
| Estrategia | `static_ast` |
| Comprueba que | Direct use of Path() within load() prevents substituting a virtual filesystem for unit testing. |
| Escenarios | Analyze source code for constructor-injected filesystem dependency |
| Falla si | The AST of TransformersEngine.load contains calls to Path() to read files, indicating hard-coded reliance on the local disk. |
| Pasa si | The load method depends on a FileSystem abstraction (e.g., a protocol or interface) provided via constructor, removing the hard-coded Path instantiation. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_27.py::test_engine_avoids_direct_filesystem_access` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Only checks for presence of Path instantiation, not if the interface is well-designed.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | The load method writes directly to os.environ to control transformer behavior. |
| Estrategia | `static_ast` |
| Comprueba que | Global environment modification prevents parallel test execution and clean isolation. |
| Escenarios | Scan load method for os.environ assignments |
| Falla si | The AST shows explicit assignments to os.environ (e.g., os.environ['HF_HUB_OFFLINE'] = '1'), indicating cross-test interference. |
| Pasa si | The configuration settings are passed via the object instance (settings) and used as flags in library calls, avoiding global environment mutations. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_28.py::test_engine_no_global_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the underlying library actually respects the non-environment way of setting these flags.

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
| Condición | The _post_with_retry function calls time.sleep directly for retry delays. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a direct time.sleep() call inside the retry logic indicates a lack of injectable clock/sleeper dependency. |
| Escenarios | Verify _post_with_retry source code AST does not contain 'time.sleep' |
| Falla si | The test fails because the AST inspection finds an explicit 'time.sleep' call within the _post_with_retry function scope, confirming the delay is hard-coded. |
| Pasa si | The test passes because the code has been refactored to use a provided sleeper or clock interface, removing the direct dependency on the 'time' module for delays. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_29.py::test_retry_logic_no_hardcoded_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects the presence of the call; it does not verify if the injected sleeper actually functions correctly in a runtime test.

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
| Condición | The component contains direct, non-injectable 'fetch' calls to internal API routes within its body or effect hooks. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'fetch' calls (hard-coded endpoints) inside the component prevents testability through DI. |
| Escenarios | Scan the component source for unparametrized 'fetch' calls pointing to '/api/accounting-periods'. |
| Falla si | The check FAILS because the source code explicitly invokes global 'fetch' inside component methods like 'fetchPeriods' and 'handleCreate', confirming a hard-coded network dependency. |
| Pasa si | The check PASSES because the 'fetch' logic has been refactored out of the component into an injectable service or repository interface, removing the direct global dependency. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_30.test.tsx::test_no_hardcoded_fetch_in_accounting_periods` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis detects the presence of hard-coded calls but cannot infer the quality of a hypothetical DI implementation.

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
| Condición | The `_post_with_retry` function directly calls `time.sleep`, preventing injection of a deterministic clock/waiter during testing. |
| Estrategia | `static_ast` |
| Comprueba que | The implementation must delegate sleeping to an injected provider or use an abstraction rather than the global `time` module, allowing tests to verify retry intervals without blocking execution. |
| Escenarios | Static analysis of `_post_with_retry` body for `time.sleep` calls. |
| Falla si | The assertion fails because an AST lookup for `time.sleep` within the `_post_with_retry` function returns a positive match, confirming a hard-coded dependency. |
| Pasa si | The assertion passes because the direct dependency on `time.sleep` has been replaced by a call to an injected service or interface, and the code contains no remaining references to the `time.sleep` function. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_31.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Does not verify the quality of the injected sleeper, only the removal of the hard-coded dependency.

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
| Condición | Direct modification of os.environ within load() |
| Estrategia | `static_ast` |
| Comprueba que | The load() method must not mutate global process state (os.environ). |
| Escenarios | Check for assignments to os.environ inside the load method body. |
| Falla si | The test fails because the AST contains 'os.environ' assignment nodes within the 'load' method scope, indicating hard-coded global state pollution. |
| Pasa si | The test passes because no assignment to 'os.environ' exists in the 'load' method, implying environment configuration is passed via the constructor. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_32.py::test_transformers_engine_no_global_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Only checks for static assignments; cannot detect dynamic 'exec' or 'eval' based mutations.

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
- probe-033: LLM budget exhausted during generation: Model-call cap (160) reached.
- probe-034: generation skipped (LLM budget exhausted).
- probe-035: generation skipped (LLM budget exhausted).
- Test execution is disabled; results were not validated in this generation run.
- probe-023: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-027: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-031: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-032: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-033, probe-034, probe-035
