# Verification report — C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria

| | |
|---|---|
| **Investigación** | `C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-14T19:45:19+00:00 |
| **Suite** | `probe-c--users-duck-desktop-taller-veraud-appd-06d6db49` — generador `testability-probe-0.1` |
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
| Condición | The file 'app/api/journal-entries/route.ts' directly imports and uses the Prisma client instance from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries prohibit direct database access in the API route layer; services or repositories must be used instead. |
| Escenarios | Parse the AST of the route file to detect imports originating from '@/lib/prisma'. |
| Falla si | The check fails because the import statement 'import { prisma } from "@/lib/prisma";' is present in the source code of the route file. |
| Pasa si | The check passes because the direct import from '@/lib/prisma' has been removed, and the route relies on injected service calls instead. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on specific import paths and does not verify the content of the service/repository layer that replaces the direct import.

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
| Condición | Source code contains an import statement referencing @/lib/prisma within the app/api directory |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries prevent direct persistence layer access in API routes to ensure separation of concerns. |
| Escenarios | Check that no import statement in app/api/cash-flow-statement/route.ts uses the '@/lib/prisma' module specifier. |
| Falla si | The test fails because it finds 'import { prisma } from "@/lib/prisma"' in the route file, confirming the direct dependency. |
| Pasa si | The test passes because the import statement is removed or refactored to use an abstraction layer, verifying the architectural constraint is met. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_route_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks static source imports. Dynamic imports using 'require' or 'import()' are not detected.
- Requires access to the file system to read source code.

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
| Comprueba que | Enforce architectural boundary by preventing the API layer from directly importing the database client. |
| Escenarios | Read app/api/accounts/route.ts and inspect imports for prisma dependency. |
| Falla si | The test fails because the AST contains an import declaration matching '@/lib/prisma', indicating a violation of the architectural boundary. |
| Pasa si | The test passes because the import statement is absent or replaced by an interface/service layer call that does not refer to the prisma client directly. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only verifies the existence of the import statement; it does not verify the content of the replacement service layer.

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
| Condición | The file app/api/journal-entries/[id]/route.ts imports the prisma client from @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | The Route layer must not depend on the data access layer (Prisma). This is enforced by inspecting the AST to ensure no ImportDeclaration matches the forbidden path. |
| Escenarios | Analyze the source file for import statements. |
| Falla si | The assertion fails because an import statement for '@/lib/prisma' is detected in the source code, confirming the forbidden direct coupling. |
| Pasa si | The assertion passes because the direct import is removed, reflecting that the route now interacts with an abstraction or service layer instead. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the replacement is a valid service layer, only that the direct Prisma dependency is removed.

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
| Condición | The file app/api/accounting-periods/route.ts contains an import declaration targeting @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundary by verifying that no import path in the Route layer resolves to the prohibited persistence layer module. |
| Escenarios | Read the source file content and perform AST traversal for ImportDeclaration nodes. |
| Falla si | The check fails because an import path matching '@/lib/prisma' is detected within the AST of app/api/accounting-periods/route.ts. |
| Pasa si | The check passes because the import declaration for '@/lib/prisma' has been removed, and the file exclusively uses authorized service layer modules. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_does_not_import_prisma_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check assumes the import path string remains constant and does not use dynamic import() expressions.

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
| Condición | The file 'app/api/journal-entries/accounts/route.ts' must not contain an import statement originating from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of imports ensures that the route layer does not bypass the service/repository layer to access the persistence layer. |
| Escenarios | Check route file for forbidden import string |
| Falla si | The test fails because the file contains 'import { prisma } from "@/lib/prisma"', confirming the direct dependency persists. |
| Pasa si | The test passes because the import line is removed or refactored to consume a permitted interface, signaling the constraint is satisfied. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify what replaced the dependency, only the absence of the direct import.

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
| Condición | The file app/api/leaves/route.ts contains an import statement for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying no direct dependency on the database layer exists in the API routing layer. |
| Escenarios | Check that no 'import { prisma } from "@/lib/prisma"' exists in the file. |
| Falla si | The test fails because the AST contains a node representing an import from '@/lib/prisma', confirming the prohibited direct coupling persists. |
| Pasa si | The test passes because the import statement is absent, indicating the routing layer no longer directly interacts with the database driver. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_api_route_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check identifies direct source code imports. It does not detect indirect imports via proxy modules unless those modules are also analyzed.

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
| Comprueba que | Architectural boundaries are violated if the Route layer directly accesses the database client. |
| Escenarios | Scan the imports of app/api/executive-summary/route.ts for patterns matching '@/lib/prisma'. |
| Falla si | The check fails because an import statement matching '@/lib/prisma' is detected in the abstract syntax tree (AST) of the route file. |
| Pasa si | The check passes when the import statement is removed or replaced with an import from an approved service/repository layer. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for this specific path; does not enforce the existence of an alternative layer.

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
| Condición | The file 'app/api/daily-book/route.ts' contains an import statement for '@prisma/client' or '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying that the route file does not directly depend on the database layer. |
| Escenarios | Check imports in the route file via AST analysis |
| Falla si | The check fails because an explicit import declaration from '@prisma/client' or '@/lib/prisma' is detected in the abstract syntax tree, confirming direct coupling. |
| Pasa si | The check passes because the source file no longer contains import statements targeting the database layer, indicating a successful decoupling via a service or repository pattern. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_route_layer_no_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on specific import paths and does not detect aliased or dynamic imports of the prisma client.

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
| Condición | The file app/api/orders/route.ts contains a top-level import from @/lib/prisma, indicating a direct architectural coupling with the database layer. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary validation: API routes must not import internal database client modules directly. |
| Escenarios | Scan the AST of the target file to identify import declarations targeting the prohibited module. |
| Falla si | Assertion fails when the AST walker identifies an 'ImportDeclaration' whose 'source.value' is exactly '@/lib/prisma'. |
| Pasa si | Assertion passes when no 'ImportDeclaration' in the file matches the prohibited string '@/lib/prisma', ensuring the dependency is removed or abstracted. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_no_direct_prisma_import_in_route_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only verifies the presence of the import statement, not the actual usage of the prisma object; however, in JS/TS, the import itself triggers the coupling violation.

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
| Condición | The file app/api/accounting/dashboard/route.ts imports the Prisma client instance from @/lib/prisma, which violates the architectural layer boundary. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce that the Route layer does not have a direct dependency on the database access layer (@/lib/prisma). |
| Escenarios | Scanning the AST of app/api/accounting/dashboard/route.ts for any ImportDeclaration that references '@/lib/prisma'. |
| Falla si | The static analysis identifies an import statement: 'import { prisma } from "@/lib/prisma";' or similar imports from that path, causing the test to fail. |
| Pasa si | The test passes because the import declaration is removed, indicating the Route layer no longer has a direct coupling to the database access layer. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_route_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check does not verify whether a service layer was actually introduced, only that the direct dependency is absent.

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
| Condición | The `todayIsoUtc` function lacks an override parameter, forcing reliance on the global `new Date()` constructor. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a parameter-less `todayIsoUtc` function that invokes `new Date()` internally makes testing date-dependent logic impossible in isolation. |
| Escenarios | Static inspection of the function signature in route.ts. |
| Falla si | The check FAILS because `todayIsoUtc` accepts zero arguments, confirming that the function cannot be injected with a mock date and remains hardcoded to the execution-time wall clock. |
| Pasa si | The check PASSES because `todayIsoUtc` now accepts an optional parameter (e.g., `date: Date`), allowing callers or test suites to pass a specific date instead of relying on `new Date()`. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_is_controllable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the existence of an injection seam. It does not enforce a specific DI framework.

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
| Condición | The component directly instantiates 'new Date()' to determine default 'from'/'to' ranges. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of 'new Date()' calls in the top-level scope or state initializers indicates an uncontrolled dependency on system time. |
| Escenarios | Search for 'new Date()' instantiation in component top-level or state initializers. |
| Falla si | AST inspection reveals 'new Date()' within the component module, proving the component cannot have its baseline date controlled by tests. |
| Pasa si | The component relies on an injected clock or props for date initialization, making 'new Date()' absent from the component's internal state logic. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_uncontrolled_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only identifies the presence of the call, not its usage context.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | Usage of 'setTimeout' within 'useEffect' hooks without injection. |
| Estrategia | `static_ast` |
| Comprueba que | Direct use of 'setTimeout' in a hook creates a non-deterministic temporal dependency that cannot be manipulated via test-time timers. |
| Escenarios | Search for 'setTimeout' within useEffect hooks. |
| Falla si | AST inspection identifies 'setTimeout' in the 'useEffect' block, meaning tests cannot bypass or advance the schedule deterministically. |
| Pasa si | The effect either avoids internal scheduling or uses a mockable scheduling interface/provider, rendering 'setTimeout' absent from the component logic. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_uncontrolled_set_timeout` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the setTimeout duration is 0, which is technically still an asynchronous event loop tick.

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
| Condición | The file 'app/api/balance-sheet/route.ts' contains a top-level import of the global 'prisma' singleton from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces that the database client is not a hard-coded global import, which is the root cause of the lack of dependency injection. |
| Escenarios | Scanning the route file for an 'import { prisma }' statement. |
| Falla si | The test fails because the AST scan finds an import statement from '@/lib/prisma', confirming the hard-coded dependency exists. |
| Pasa si | The test passes because the import from '@/lib/prisma' has been removed, indicating that the dependency is no longer coupled to the global singleton. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_prisma_singleton_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check ensures the global singleton is not directly imported but does not mandate a specific injection mechanism (e.g., passing as an argument or via context).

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
| Condición | The component directly invokes global 'fetch' to perform API operations within handler functions instead of consuming an injected service interface. |
| Estrategia | `static_ast` |
| Comprueba que | A testable component should accept a service provider as a prop or context; detecting raw 'fetch' calls inside handler functions confirms tight coupling to the network layer. |
| Escenarios | Analyze the source code of ProductsCatalogPage to verify that 'handleSaveProduct', 'loadData', and 'handleToggleProductStatus' utilize global 'fetch' rather than an interface-based service. |
| Falla si | The static analysis finds 'fetch' calls directly within the component's event handlers, confirming the absence of an abstraction layer and the persistence of the dependency on the global network boundary. |
| Pasa si | The component signature or context consumption logic has changed to allow an optional service prop; the direct 'fetch' references are removed in favor of calling methods on an injected interface, allowing the check to pass. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_component_lacks_service_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis can detect the use of 'fetch' but requires manual inspection to confirm the total absence of a service wrapper.
- Does not enforce a specific DI framework, only the presence of an injectable dependency.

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
| Condición | Direct instantiation of 'new Date()' inside the ReadableStream start block |
| Estrategia | `static_ast` |
| Comprueba que | The code under test uses 'new Date()' to generate dynamic timestamps, which prevents deterministic verification of the stream's 'CONNECTED' event. |
| Escenarios | Static analysis of the GET function body looking for 'new Date()' calls in the start method |
| Falla si | The test fails because the AST contains a 'NewExpression' targeting 'Date' inside the 'start' method of the ReadableStream configuration, confirming ambient clock dependency. |
| Pasa si | The test passes because the code has been refactored to accept a time provider (e.g., an injected function or parameter) instead of calling the global 'Date' constructor directly. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_in_sse_start` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot distinguish between intentional ambient clock use and potential wrapped implementations; it only flags the presence of the global constructor.

### Verificación probe-018

| Campo | Detalle |
|---|---|
| Condición | Direct call to 'Date.now()' within the heartbeat interval function |
| Estrategia | `static_ast` |
| Comprueba que | The heartbeat logic uses 'Date.now()' to inject timestamps into the stream, which cannot be controlled or verified in tests. |
| Escenarios | Static analysis of the heartbeat interval function body searching for 'Date.now()' |
| Falla si | The test fails because the AST finds a 'CallExpression' for 'Date.now()' within the 'setInterval' callback, indicating hardcoded dependency on system time. |
| Pasa si | The test passes because the heartbeat logic now uses a provided clock or a fixed/injected timestamp function that allows for deterministic verification. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_18.test.tsx::test_no_ambient_date_now_in_heartbeat` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check specifically targets 'Date.now()'. If the developer replaces it with a different ambient clock source (e.g., performance.now()), this check will not trigger.

<a id="hallazgo-17"></a>
## Hallazgo 17 — Uncontrolled system clock dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The code reads the ambient system clock directly. Because there is no injected clock or time-provider parameter, tests cannot simulate different years to verify the logic for period boundaries, making the behavior non-deterministic relative to the test environment.

**Impacto:** Tests must rely on system-level clock manipulation (e.g., using fake timers or monkeypatching the global Date object) rather than standard dependency injection, which is fragile and non-idiomatic.

**Recomendación original:** Inject a clock service or accept an optional 'year' parameter that defaults to the current year only if not provided, or better, pass the current date as a dependency.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-18"></a>
## Hallazgo 18 — Uncontrolled global fetch dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'send' function is defined locally and calls 'fetch' directly. There is no mechanism to inject a custom fetcher or transport, meaning tests cannot isolate the dialog logic from the network layer without global side effects.

**Impacto:** Tests are forced to rely on global environment manipulation (e.g., jest.spyOn(global, 'fetch')) rather than clean dependency injection, making tests brittle and harder to parallelize.

**Recomendación original:** Refactor the dialog components to accept an optional 'fetcher' or 'apiClient' dependency via props, defaulting to the global fetch if not provided.

### Verificación probe-020

| Campo | Detalle |
|---|---|
| Condición | The component defines and uses a top-level async function 'send' that directly calls the global 'fetch' API, preventing injection of a test transport. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of a hard-coded global-dependent 'send' function in the module scope that is used by exported components, rather than accepting a configurable fetcher as a prop or context dependency. |
| Escenarios | Analyze the module source for the existence of the 'send' function and its direct invocation of 'fetch'. |
| Falla si | The assertion fails because 'send' is defined as a standalone function in the module scope and uses 'fetch' internally, making it impossible to pass a mock without spying on the global 'fetch' object. |
| Pasa si | The assertion passes if the 'send' function is removed from the top-level scope and the components are updated to accept an injected API client or fetcher via props, which can then be mocked in isolation. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_20.test.tsx::test_schedule_dialogs_has_no_global_send_function` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the structural presence of the hard-coded dependency; it does not confirm the behavior of the network transport itself.

<a id="hallazgo-19"></a>
## Hallazgo 19 — Uncontrollable Time Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically.

**Impacto:** Tests are coupled to the execution time, leading to brittle test suites that fail when run at different times of the month or year.

**Recomendación original:** Inject a clock provider or accept the current date as a prop.

### Verificación probe-021

| Campo | Detalle |
|---|---|
| Condición | The component initializes state using 'new Date()' directly within the render body, prohibiting test-time clock injection. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' in the component body demonstrates a lack of time-seam injection (prop or context). |
| Escenarios | Component initialization logic during render |
| Falla si | AST analysis reveals an unparameterized 'new Date()' constructor call within the component function, confirming the temporal dependency is hardcoded. |
| Pasa si | The component consumes a clock provider or a 'date' prop, and 'new Date()' is absent from the render body, allowing the component to be tested with deterministic time. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_21.test.tsx::test_accounting_periods_no_direct_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only flags the presence of the problematic constructor; it does not verify the architectural quality of the replacement.

<a id="hallazgo-20"></a>
## Hallazgo 20 — Hardcoded Environment and Filesystem Dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem.

**Impacto:** The script cannot be tested in a CI/CD pipeline or isolated unit test environment without requiring a live database and filesystem access.

**Recomendación original:** Refactor 'main' to accept a database connection object and an output stream/buffer as arguments instead of constructing them internally.

### Verificación probe-022

| Campo | Detalle |
|---|---|
| Condición | The script 'extract_erp_modules.py' directly accesses 'os.environ' and 'sys.argv'/'Path.write_text' within its 'main' logic rather than accepting injected dependencies. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should have its configuration and output streams passed as arguments. The existence of top-level or 'main'-level calls to 'os.environ' or 'pathlib.Path.write_text' indicates hard-coupled dependencies. |
| Escenarios | Analyze the abstract syntax tree of 'extract_erp_modules.py' to detect 'os.environ' access or 'Path' instantiation within the 'main' function or equivalent script entry point. |
| Falla si | The assertion FAILS if the AST search detects 'os.environ.get' calls or 'Path(...).write_text()' inside the 'main' function, confirming the hardcoded dependency on global environment state. |
| Pasa si | The assertion PASSES if the 'main' function signatures are refactored to accept an environment-dictionary-like object and a file-like output object, removing the direct calls to host global state. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_22.py::test_script_dependencies_decoupled` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static evidence of hardcoding; refactoring must ensure logic is decoupled from 'sys.argv'. Does not check if the injection interface is ergonomic.

<a id="hallazgo-21"></a>
## Hallazgo 21 — Hard-coded dependency on system clock

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way.

**Impacto:** Tests for dashboard reports are forced to rely on global state manipulation or are restricted to testing only the current date.

**Recomendación original:** Refactor 'getPresetRange' to accept an optional 'now' parameter (a Date object or timestamp) that defaults to 'new Date()' if not provided.

### Verificación probe-023

| Campo | Detalle |
|---|---|
| Condición | The function 'getPresetRange' contains a hardcoded 'new Date()' call and lacks a parameter for an override clock. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of 'new Date()' inside the function signature vs presence of a parameter that defaults to a date. |
| Escenarios | Analyze the function signature of 'getPresetRange' for a parameter of type Date or number. |
| Falla si | The check fails because the function signature only accepts the 'preset' argument, and the AST scan reveals an internal instantiation of 'new Date()'. |
| Pasa si | The check passes because the function signature now accepts an optional 'now' parameter (Date\|number), and the internal logic uses this parameter if provided instead of relying solely on a hardcoded 'new Date()'. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_23.test.tsx::test_get_preset_range_dependency_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural pattern (DI) rather than a specific library or framework implementation.

<a id="hallazgo-22"></a>
## Hallazgo 22 — Hard-coded threading primitives in ModelState

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación probe-024

| Campo | Detalle |
|---|---|
| Condición | The ModelState class hard-codes threading.Lock and initiates its own threading.Thread, making it impossible to inject synchronous or mock concurrency primitives for testing. |
| Estrategia | `static_ast` |
| Comprueba que | Checks if the constructor signature of ModelState is fixed and lacks parameters for dependency injection of synchronization or thread-management primitives. |
| Escenarios | Verify that the class constructor signature contains no arguments for passing external lock or thread-execution strategies. |
| Falla si | The check fails because the constructor `__init__` contains only a `warmup` parameter and internally instantiates `threading.Lock()`, preventing any external control over concurrency during tests. |
| Pasa si | The check passes when the constructor `__init__` is updated to accept optional dependencies (e.g., `lock_factory: Callable[[], Any] = threading.Lock`) that allow the test suite to pass in a `MagicMock` or a dummy lock implementation. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_24.py::test_model_state_constructor_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This is a structural check that looks for injection points in the class signature; it does not confirm if the injected primitives are actually utilized by the runtime behavior.

<a id="hallazgo-23"></a>
## Hallazgo 23 — Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación probe-025

| Campo | Detalle |
|---|---|
| Condición | The `executeTransformation` function hardcodes `new Date()` within the database transaction without accepting a clock or date parameter. |
| Estrategia | `static_ast` |
| Comprueba que | Check if `executeTransformation` or `registerTransformation` signatures define a date parameter, preventing time-uncontrollable behavior. |
| Escenarios | Verify signature of `executeTransformation`; Verify signature of `registerTransformation` |
| Falla si | The assertion fails because `executeTransformation` takes only `productId`, `quantity`, `notes`, and `employeeId`, forcing the use of the system's `new Date()`. |
| Pasa si | The assertion passes when the functions are updated to accept an optional `date` parameter (e.g., `date?: Date`) which is used instead of `new Date()` if provided. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_25.test.tsx::test_time_seam_exists` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the signature seam; it does not verify that the logic correctly respects the injected date (that would require a dynamic behavioral test).

<a id="hallazgo-24"></a>
## Hallazgo 24 — Uncontrollable heartbeat timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación probe-026

| Campo | Detalle |
|---|---|
| Condición | Use of hard-coded global `setInterval` for heartbeat management |
| Estrategia | `static_ast` |
| Comprueba que | The code uses a naked `setInterval` call, making it impossible to substitute a mock timer during testing without intercepting the global scope. |
| Escenarios | Scan the module's AST for `setInterval` invocations in the `start` method of the `ReadableStream`. |
| Falla si | The assertion fails because an AST node representing a `setInterval` call is found within the component, confirming reliance on the global runtime timer. |
| Pasa si | The assertion passes because the component now consumes an injected scheduler or timer interface, and the hard-coded `setInterval` call has been removed from the source. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_26.test.tsx::test_no_hardcoded_set_interval` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This is a static check; it cannot detect if the timer logic has been moved to an external helper module that is still not injectable.

<a id="hallazgo-25"></a>
## Hallazgo 25 — Uninjectable HTTP client

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance.

**Impacto:** Testing network failure scenarios requires complex transport-level mocking rather than simple client substitution.

**Recomendación original:** Allow the injection of an httpx.Client instance or a factory for the client in the constructor.

### Verificación probe-027

| Campo | Detalle |
|---|---|
| Condición | GeminiHttpClient instantiates its own httpx.Client inside the constructor instead of allowing an injected instance. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of hardcoded 'httpx.Client(...)' instantiation inside the constructor prevents test-time client substitution. |
| Escenarios | Initialize GeminiHttpClient with a custom client mock. |
| Falla si | The constructor contains a direct call to 'httpx.Client()'. An assertion checking for the absence of 'httpx.Client' calls inside the constructor will fail because the client is locally constructed. |
| Pasa si | The constructor accepts an optional 'client' argument (or uses a factory) and uses it directly, thus the constructor's AST no longer contains a direct 'httpx.Client()' instantiation, and the assertion passes. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_27.py::test_gemini_client_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not check transport injection, only the top-level client substitution.
- Static analysis of AST may miss complex factory patterns if they are not explicitly prohibited.

<a id="hallazgo-26"></a>
## Hallazgo 26 — Hard-coded filesystem and environment dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación probe-029

| Campo | Detalle |
|---|---|
| Condición | The code modifies global process environment variables (HF_HUB_OFFLINE/TRANSFORMERS_OFFLINE) directly. |
| Estrategia | `static_ast` |
| Comprueba que | Detects if the component forces global process settings rather than allowing configuration via the constructor or settings object. |
| Escenarios | Check for os.environ assignments within TransformersEngine |
| Falla si | The test fails if any statement assigns values to os.environ keys, indicating global environment side-effects are present. |
| Pasa si | The test passes if environment settings are retrieved from a configuration object injected during initialization rather than being forced via direct assignment. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_29.py::test_engine_avoids_global_environment_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Cannot detect dynamic environment manipulation if hidden behind indirect helper calls.

<a id="hallazgo-27"></a>
## Hallazgo 27 — Uncontrollable retry delay

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic.

**Impacto:** Tests for retry behavior are forced to wait for real-time delays, increasing test suite execution time.

**Recomendación original:** Inject a sleeper or clock abstraction into the retry logic to allow tests to advance time or skip delays.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
| Condición | The component uses the global 'fetch' function directly within internal data fetching methods instead of an injected API client. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces separation of concerns by ensuring that network interaction logic is not hard-coded as a direct call to 'fetch' within the component's internal methods (fetchPeriods, handleCreate). |
| Escenarios | Static analysis of the source code for direct 'fetch' invocations within the scope of AccountingPeriodsPage |
| Falla si | The test fails if the abstract syntax tree contains a 'fetch(' call, indicating that the network dependency is tightly coupled to the component. |
| Pasa si | The test passes if the 'fetch' call is removed or replaced by a call to an external, potentially mockable, API service interface. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_30.test.tsx::test_component_does_not_use_direct_fetch` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the absence of direct 'fetch' calls; it does not mandate any specific DI framework, just that the direct call is absent.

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
| Condición | Direct call to time.sleep inside _post_with_retry |
| Estrategia | `static_ast` |
| Comprueba que | The retry mechanism must use a clock interface or sleeper dependency rather than the blocking global time.sleep function to ensure testable delays. |
| Escenarios | Static inspection of _post_with_retry function body |
| Falla si | The test fails because the AST contains a call node to time.sleep, indicating the retry logic is coupled to the system clock. |
| Pasa si | The test passes because the code uses an injected clock or a controlled sleeper, and the call to time.sleep is absent. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_31.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects usage of the 'time' module's sleep function; does not verify if an alternative implementation is used correctly.

<a id="hallazgo-30"></a>
## Hallazgo 30 — Hard-coded environment and filesystem dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación probe-033

| Campo | Detalle |
|---|---|
| Condición | The load() method calls Path.read_text() directly using class-internal logic. |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coded filesystem calls prevent the use of in-memory configuration mocks. |
| Escenarios | Code analysis of the load method in TransformersEngine |
| Falla si | The assertion fails because Path objects or direct filesystem I/O calls exist within the logic flow of load(). |
| Pasa si | The assertion passes because the dependency is satisfied via an injected gateway/provider interface instead of direct Path usage. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_33.py::test_transformers_engine_no_direct_filesystem_io` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify the quality of the gateway, only the removal of direct Path/IO calls in load().

<a id="hallazgo-31"></a>
## Hallazgo 31 — Direct use of uncontrolled time and timer dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite.

**Impacto:** Tests for the realtime stream are forced to rely on real-time execution, making them slow, flaky, and unable to verify specific heartbeat logic or timestamp behavior deterministically.

**Recomendación original:** Introduce a timer/clock abstraction (e.g., a Clock interface) that can be injected into the route handler or the hub, allowing tests to provide a virtual clock or a mock timer.

### Verificación probe-034

| Campo | Detalle |
|---|---|
| Condición | The `start` method of the `ReadableStream` directly references global `setInterval` and `Date.now()` without using an injectable clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | Check that the component source code does not contain direct invocations of global timer functions within its logic block, ensuring dependency inversion for time-based operations. |
| Escenarios | Analyze the AST of the GET handler in the route file to ensure no calls to setInterval or Date.now are made directly. |
| Falla si | The oracle fails because the AST search identifies calls to global.setInterval and Date.now within the ReadableStream start() callback, confirming the component is coupled to the system clock. |
| Pasa si | The oracle passes because the component has been refactored to consume a timer/clock dependency (e.g., via a context or parameter), rendering direct global timer usage absent. |
| Prueba | `tests/test_da735c1f_0928_5eff_9b0b_94c7876cc593_34.test.tsx::test_realtime_stream_avoids_global_timers` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis can produce false positives if internal helper functions are named similarly, but it is highly effective against direct global usage patterns described in the finding.

<a id="hallazgo-32"></a>
## Hallazgo 32 — Direct dependency on system clock via new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object.

**Impacto:** Tests cannot reliably assert the behavior of the component for specific date ranges because the initial state is coupled to the execution time of the test.

**Recomendación original:** Refactor the component to accept a clock provider or pass the initial dates as props from a parent component that manages the time context.

### Verificación probe-035

| Campo | Detalle |
|---|---|
| Condición | Existence of module-level functions invoking 'new Date()' for state initialization within page components. |
| Estrategia | `static_ast` |
| Comprueba que | Detects if 'todayIso', 'startOfYearIso', or 'startOfMonthIso' contain direct 'new Date()' calls which prevent controlled initialization in testing. |
| Escenarios | Check source code for direct 'new Date()' instantiations inside functions exported or defined at the module level in page files. |
| Falla si | The assertion fails because 'new Date()' is detected as a direct call in 'todayIso', 'startOfYearIso', or 'startOfMonthIso', confirming that the initialization logic is coupled to system time. |
| Pasa si | The assertion passes because the functions have been refactored to accept a date/time dependency or have been moved, eliminating direct instantiation of the system clock within the module scope. |
| Prueba | `tests/test_e14e7f51_db12_555f_b142_32b2a4f5a24d_35.test.tsx::test_no_module_level_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis can detect the presence of the code pattern, but cannot verify if the component actually receives controlled time inputs without runtime dependency injection.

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
- eab17b12-52d6-592e-b4e5-728cd8f89759: planning failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); no verification planned for this finding.
- b645d244-846f-5525-978c-74420ad55905: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- probe-019: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-028: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-032: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- Test execution is disabled; results were not validated in this generation run.
- Not shipped (not discriminating the condition or never generated): probe-019, probe-028, probe-032
