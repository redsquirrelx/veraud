# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-17T23:44:25+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-865fd4b0` — generador `testability-probe-0.1` |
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
| Condición | The file app/api/journal-entries/route.ts imports the prisma client instance from @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces separation of concerns by ensuring that API route handlers do not directly dependency-inject or import the persistence (Prisma) client. |
| Escenarios | Parse the source code for import statements referencing '@/lib/prisma'. |
| Falla si | The check fails because an import statement containing 'import { prisma } from "@/lib/prisma"' is detected in the AST. |
| Pasa si | The check passes because the direct import of '@/lib/prisma' is absent, indicating reliance on a service or repository abstraction layer. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only covers the specific import path for the global prisma instance; it does not verify if the logic has been successfully migrated to a service layer.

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
| Condición | The file app/api/cash-flow-statement/route.ts contains an import declaration targeting the @/lib/prisma module. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the AST for import declarations ensures that specific forbidden modules are not referenced by the API route files, enforcing architectural decoupling. |
| Escenarios | Scan the file contents for an import matching 'from "@/lib/prisma"' |
| Falla si | The oracle parses the AST, finds an ImportDeclaration node with a source value equal to '@/lib/prisma', and throws an AssertionError, failing the test. |
| Pasa si | The oracle parses the AST, verifies that no ImportDeclaration exists referencing '@/lib/prisma', confirming the dependency is absent and the test passes. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies direct static imports. It does not detect dynamic imports (require) or indirect usage through intermediary proxy modules.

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
| Condición | The file app/api/accounts/route.ts contains an import declaration that imports 'prisma' from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries are maintained by preventing the Route layer from bypassing service layers to access the database directly. |
| Escenarios | Check imports in app/api/accounts/route.ts during static analysis. |
| Falla si | The assertion fails because the AST contains an ImportDeclaration node where the source is '@/lib/prisma' and the imported identifier is 'prisma'. |
| Pasa si | The assertion passes because the direct import statement is removed, replaced by an injection-based service layer or internal interface. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_route_layer_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only validates the presence of the prohibited import; it does not verify the architectural quality of the replacement service layer.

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
| Condición | The file app/api/journal-entries/[id]/route.ts contains an import statement for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural isolation by preventing the API route layer from directly importing the database client. |
| Escenarios | Scanning the source code of the API route for dependency injection violations. |
| Falla si | The static analysis finds an import node referencing '@/lib/prisma', which indicates the API layer is tightly coupled to the database client. |
| Pasa si | The import of '@/lib/prisma' is absent or replaced by a service-layer abstraction, causing the test to pass. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_layer_prisma_import_restriction` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only detects direct imports via 'import' statements; it does not detect dynamic 'require' or other indirect access methods.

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
| Condición | The file app/api/accounting-periods/route.ts imports the @/lib/prisma module. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundaries by ensuring the route handler does not reference the persistence layer directly via its module alias. |
| Escenarios | Check static imports in app/api/accounting-periods/route.ts for strings matching '@/lib/prisma' |
| Falla si | The test fails because the AST contains an ImportDeclaration targeting '@/lib/prisma', confirming the architectural violation. |
| Pasa si | The test passes because no import statement in the file matches the prohibited module path, indicating compliance with the service-layer abstraction. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects explicit imports via @/lib/prisma. Does not detect indirect access if the Prisma client is passed as a dependency from another scope.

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
| Condición | Import of '@/lib/prisma' in 'app/api/journal-entries/accounts/route.ts' |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement by detecting forbidden module imports at the static analysis level. |
| Escenarios | Read AST of route.ts to detect any import statement containing '@/lib/prisma' |
| Falla si | The oracle finds an ImportDeclaration node with source value '@/lib/prisma', triggering an assertion error. |
| Pasa si | The oracle scans the import declarations and finds no reference to '@/lib/prisma', allowing the test to pass. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_no_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only covers this specific route file; does not analyze other API routes unless added to the list.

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
| Condición | The file app/api/leaves/route.ts imports the Prisma client directly from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement requires that the API layer communicates via service or repository layers only, without direct DB client access. |
| Escenarios | Check imports for 'import { prisma } from "@/lib/prisma"' |
| Falla si | The assertion fails because the AST contains an ImportDeclaration targeting '@/lib/prisma' which assigns to 'prisma', confirming direct coupling exists. |
| Pasa si | The assertion passes because the direct import statement is absent, indicating the layer dependency has been decoupled. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_api_route_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Checks for specific import paths; does not account for indirect access via dynamic require or aliased exports.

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
| Condición | The file app/api/executive-summary/route.ts imports the database client from @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of imports in the API route confirms no direct dependency on the database client module. |
| Escenarios | Import check on app/api/executive-summary/route.ts |
| Falla si | The assertion fails because the AST includes an 'ImportDeclaration' whose source value is '@/lib/prisma'. |
| Pasa si | The assertion passes because no 'ImportDeclaration' in the AST resolves to '@/lib/prisma'. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_route_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for this specific file path; does not enforce the architectural constraint globally unless added to other files.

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
| Condición | The file app/api/daily-book/route.ts imports the prisma client instance from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundaries by ensuring the route layer does not import the database client. |
| Escenarios | Parse the AST of the file and check for import declarations referencing '@/lib/prisma'. |
| Falla si | The check fails because an import declaration matching the prohibited path is found in the source tree. |
| Pasa si | The check passes because the AST contains no import statements or dynamic require calls targeting the prisma library. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_no_direct_prisma_import_in_route_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent aliases or indirect imports if the pattern is disguised, only captures the specific requested prohibition.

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
| Condición | The file app/api/orders/route.ts contains an import statement for @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying that the API layer does not directly import the database client. |
| Escenarios | Static scan of app/api/orders/route.ts source code |
| Falla si | The test fails because the AST contains an ImportDeclaration node where the source value is '@/lib/prisma', confirming the prohibited coupling. |
| Pasa si | The test passes because the import statement has been removed or replaced with an abstraction, and the AST check for the specific module string returns no matches. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_no_direct_prisma_import_in_orders_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is specific to static imports and will not catch dynamic requires or indirect dependencies if they were present.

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
| Condición | The file app/api/accounting/dashboard/route.ts imports the Prisma client instance from @/lib/prisma, which is architecturally prohibited. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces boundary constraints by ensuring no direct import of the database access layer in the API route definition. |
| Escenarios | Analyze the source code of the route file for import declarations containing '@/lib/prisma'. |
| Falla si | The test fails if the AST traversal identifies an 'ImportDeclaration' whose source value matches '@/lib/prisma', confirming the prohibited coupling exists. |
| Pasa si | The test passes if the 'ImportDeclaration' is absent or replaced by an import from a permitted service/domain abstraction layer. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_route_no_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is static and does not account for dynamic imports or aliased module resolution patterns if they were to exist.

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
| Condición | The `todayIsoUtc` function instantiates a `new Date()` internally instead of accepting a provider or parameter. |
| Estrategia | `static_ast` |
| Comprueba que | A function that generates a time-dependent value should not perform hard-coded instantiation of the system clock (new Date()) inside its body, as it prevents external control. |
| Escenarios | Static inspection of the function body of `todayIsoUtc`. |
| Falla si | The assertion fails because `todayIsoUtc` contains a hard-coded 'new Date()' call within its scope, making it impossible to override the time in tests. |
| Pasa si | The assertion passes because `todayIsoUtc` has been refactored to accept an optional date parameter (e.g., `(date: Date = new Date())`), removing the hard-coded dependency. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_not_hardcoded` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects the instantiation; does not verify runtime behavior.
- Requires the refactor to use a parameter for dependency injection of the date.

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
| Condición | The component imports and invokes the global 'Date' constructor inside function bodies instead of relying on injected time state. |
| Estrategia | `static_ast` |
| Comprueba que | Direct usage of 'new Date()' prevents the caller from controlling the simulated time, making components non-deterministic. |
| Escenarios | Search for direct instantiation of 'new Date()' in top-level or state-initializer functions. |
| Falla si | The test fails because the component explicitly calls 'new Date()' inside 'todayIso', 'startOfYearIso', or 'startOfMonthIso'. |
| Pasa si | The test passes because 'new Date()' is absent, having been replaced by props or an injected clock provider interface. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_ambient_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct instantiation; does not verify the quality of the injection mechanism provided as a replacement.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The component uses 'setTimeout' in 'useEffect' without an injection seam or alternative scheduling. |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coded use of 'setTimeout' forces tests to rely on real-time execution for async state transitions. |
| Escenarios | Search for 'setTimeout' identifiers within the component source code. |
| Falla si | The test fails because 'setTimeout' is present in the 'useEffect' hook, preventing test-controlled mock timers. |
| Pasa si | The test passes because 'setTimeout' is removed or replaced by a hook/service that supports deterministic resolution in tests. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_no_hardcoded_timeout` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection is based on simple identifier presence; doesn't distinguish between 'setTimeout' for logic vs minor UI delays.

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
| Condición | The file 'app/api/balance-sheet/route.ts' directly imports the 'prisma' singleton from '@/lib/prisma', creating a hard dependency. |
| Estrategia | `static_ast` |
| Comprueba que | Detects the presence of an 'import { prisma } from "@/lib/prisma"' statement, which prevents dependency injection. |
| Escenarios | Analysis of the AST to verify the absence of imports from the central prisma library. |
| Falla si | The assertion fails because the source code contains an import declaration for the 'prisma' object, indicating the hard-coded dependency persists. |
| Pasa si | The assertion passes because the direct import of the singleton has been removed, signaling the implementation of an abstraction or injection mechanism. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check ensures the removal of the direct singleton dependency but does not enforce a specific DI replacement pattern.
- It relies on the current import path staying consistent.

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
| Condición | The component uses global 'fetch' directly inside 'handleSaveProduct' instead of an injectable product service interface. |
| Estrategia | `static_ast` |
| Comprueba que | A testable component should accept a service layer as a dependency via props or Context, rather than invoking global 'fetch' directly. |
| Escenarios | Verify absence of direct 'fetch' calls within component event handlers. |
| Falla si | The test fails because the component source code contains hardcoded global 'fetch' calls inside 'handleSaveProduct', 'loadData', 'handleToggleProductStatus', and 'handleConfirmDeactivate', indicating a lack of abstraction for the API boundary. |
| Pasa si | The test passes because the component now consumes a product service instance (injected via props or context) to perform network operations, eliminating direct calls to the global 'fetch' API. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_component_lacks_direct_fetch_coupling` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot verify if an injected service is correctly typed, only that the direct coupling to 'fetch' has been replaced by a dependency reference.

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
| Condición | Direct instantiation of `new Date()` within the `start()` method of the `ReadableStream` constructor. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `new Date()` in the source code signifies an ambient dependency that cannot be controlled in tests. |
| Escenarios | Code analysis of `app/api/realtime/route.ts` |
| Falla si | The assertion fails because an AST traversal detects a direct call to `new Date()` inside the `start` function of the stream, indicating non-deterministic ambient clock usage. |
| Pasa si | The assertion passes because the code has been refactored to accept a clock provider (e.g., a function or interface) instead of calling the global `Date` constructor directly. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_in_stream` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify the runtime behavior, only the architectural presence of the hardcoded dependency.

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
| Condición | Direct instantiation of 'new Date()' inside the function scope of GET |
| Estrategia | `static_ast` |
| Comprueba que | The component relies on the system-provided time via the global Date object constructor, preventing dependency injection for year-based queries. |
| Escenarios | Static analysis of the GET handler function body |
| Falla si | The check fails because the Abstract Syntax Tree (AST) contains a 'NewExpression' targeting 'Date' within the 'GET' function, indicating the presence of an ambient clock dependency. |
| Pasa si | The check passes when the 'new Date()' reference is removed, replaced by an injected provider, or delegated to a controlled parameter, resulting in the absence of the global 'Date' call in that scope. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_no_ambient_date_in_get_handler` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is restricted to static analysis of the source code and does not verify runtime clock behavior.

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
| Condición | The `send` function in `app/hr/schedules/ScheduleDialogs.tsx` is defined at the module scope and calls the global `fetch` API without accepting an injectable transport or client instance. |
| Estrategia | `static_ast` |
| Comprueba que | A testable architecture should allow dependency injection of a fetcher or client rather than hard-coding a module-level `send` function that captures the global `fetch`. |
| Escenarios | Analyze the AST of the component to verify the presence of a top-level `async function send` that invokes `fetch` directly. |
| Falla si | The check fails because the module defines a static `send` function that implicitly relies on the global `fetch` scope, preventing dependency substitution. |
| Pasa si | The check passes when the module-level `send` function is removed or replaced by a pattern where components accept a service/client dependency via props (e.g., `useScheduleApi` or similar). |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_schedule_dialog_fetch_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis detects the presence of the hard-coded function but cannot verify the quality of the refactored DI implementation.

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
| Condición | The component uses 'new Date()' for state initialization instead of receiving it as a property or context. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' in the component body demonstrates a lack of time-dependency injection, preventing deterministic testing of different fiscal dates. |
| Escenarios | Component initialization logic scanning for 'new Date()' calls. |
| Falla si | The test fails because the component source code contains a 'new Date()' constructor call, confirming that it hardcodes the system clock. |
| Pasa si | The test passes because the hardcoded 'new Date()' call is replaced by a hook or prop (e.g., useClock or a 'today' prop), removing the direct coupling to the system time. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_no_direct_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct usage of 'new Date()'; does not verify if the injection mechanism is correctly implemented or used.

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
| Condición | The script 'extract_erp_modules.py' directly accesses 'os.environ' and 'sys.argv' for IO and configuration, preventing isolated testing. |
| Estrategia | `static_ast` |
| Comprueba que | A testable script should encapsulate its entry point logic into a function that accepts environment configuration and IO handles as arguments, rather than relying on module-level global reads. |
| Escenarios | Check if main logic is gated behind a function with explicit parameters vs implicit globals. |
| Falla si | The check fails because the script's 'main' scope uses 'os.environ' directly and calls 'Path().write_text()' on 'sys.argv[1]' at the module top-level or within an unparameterized function, demonstrating global side-effect coupling. |
| Pasa si | The check passes when the script is refactored to wrap its core logic in a function taking (db_dsn: str, output_path: str) arguments, eliminating direct dependence on 'os.environ' and 'sys.argv' within the logic body. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_21.py::test_dependency_injection_pattern` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural design pattern and cannot verify the correctness of the internal data extraction logic.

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
| Condición | The function 'getPresetRange' lacks an optional 'now' date parameter and internally invokes 'new Date()'. |
| Estrategia | `static_ast` |
| Comprueba que | Ensures the function signature accepts an injectable date or clock reference, enabling deterministic testing of historical time ranges. |
| Escenarios | Call 'getPresetRange' with a specific date argument to verify if the internal clock is bypassed. |
| Falla si | The assertion fails because 'getPresetRange' signature does not include a parameter of type Date, and inspection shows it calls 'new Date()' internally, binding it strictly to the current system wall clock. |
| Pasa si | The assertion passes because the function signature has been refactored to accept an optional 'now: Date' parameter, allowing the caller to provide an arbitrary timestamp instead of defaulting to 'new Date()'. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_22.test.tsx::test_get_preset_range_controllability` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis assumes function signature changes are the required mechanism for controllability.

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
| Condición | The ModelState class hardcodes threading.Lock instantiation in its constructor instead of accepting an injected lock object. |
| Estrategia | `static_ast` |
| Comprueba que | A testable implementation must allow injection of a lock instance or a synchronization strategy to avoid creating a new hardcoded lock inside the constructor. |
| Escenarios | Verify __init__ signature and body to ensure it accepts an optional lock parameter. |
| Falla si | The assertion fails because ModelState.__init__ executes 'self.generation_lock = threading.Lock()' without checking for or accepting an injected lock instance. |
| Pasa si | The assertion passes because ModelState.__init__ accepts a 'lock' argument and defaults to a real Lock only if none is provided, allowing tests to inject mock objects. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_23.py::test_model_state_supports_lock_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural pattern (DI) and assumes standard Python class design to facilitate controllability.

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
| Condición | The `executeTransformation` function directly instantiates `new Date()` within its logic, preventing dependency injection of a testable timestamp. |
| Estrategia | `static_ast` |
| Comprueba que | A service that performs transactional operations dependent on time must accept a clock interface or a date parameter to avoid side-effecting on the system clock. |
| Escenarios | Static analysis of the `executeTransformation` source code to detect the usage of `new Date()`. |
| Falla si | The test fails because the AST contains a call expression to `new Date()` within the body of `executeTransformation`, indicating a hardcoded time dependency. |
| Pasa si | The test passes because the code has been refactored to accept a clock provider (e.g., `DateProvider`) or an optional `date` argument, eliminating the direct `new Date()` instantiation. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_24.test.tsx::test_transformation_no_hardcoded_date` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the presence of the anti-pattern; it does not mandate a specific implementation of dependency injection.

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
| Condición | Hard-coded global setInterval invocation |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a top-level or scope-bound 'setInterval' call inside the GET route handler indicates the lack of an injectable timer interface. |
| Escenarios | Analyze the source code of the GET request handler for direct calls to the global 'setInterval' function. |
| Falla si | The test fails because an AST node representing a call to 'setInterval' is identified within the GET handler, confirming the hard-coded dependency. |
| Pasa si | The test passes because the code uses an injected timer factory (e.g., via a context object or DI container) instead of the global 'setInterval', so no direct reference to the global function is found. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_25.test.tsx::test_no_hardcoded_set_interval` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct usage; does not verify if the injection mechanism is effective or properly wired in production.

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
| Condición | GeminiHttpClient instantiates its own httpx.Client within __init__ instead of accepting an injected client instance. |
| Estrategia | `static_ast` |
| Comprueba que | The component should accept an optional httpx.Client parameter in its constructor to allow dependency substitution, rather than forcing internal instantiation. |
| Escenarios | Instantiate GeminiHttpClient and verify the presence of a client parameter in the constructor signature. |
| Falla si | The assertion fails because inspect.signature confirms __init__ lacks a 'client' or 'http_client' parameter, forcing internal instantiation of httpx.Client. |
| Pasa si | The assertion passes because the constructor has been updated to accept an optional 'client' argument, allowing test code to pass a mock client. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_26.py::test_gemini_client_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not check if the injected client is actually used, only that the injection point exists.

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
| Condición | The load() method uses hard-coded pathlib operations rather than an injected file system provider. |
| Estrategia | `static_ast` |
| Comprueba que | Direct usage of Path/json in load() prevents substituting the filesystem for testing. |
| Escenarios | Code analysis of load method implementation |
| Falla si | The assertion fails because load() imports or uses pathlib.Path directly instead of an abstraction, confirming the component is coupled to the physical disk. |
| Pasa si | The assertion passes when the component accepts a file system interface via constructor injection, removing direct pathlib calls from the load() scope. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_27.py::test_engine_filesystem_coupling` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot verify the behavior of dynamic imports, but captures the structural coupling requested.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | The engine modifies os.environ in the load() method. |
| Estrategia | `static_ast` |
| Comprueba que | Direct modification of os.environ prevents test isolation, as mutations persist across test cases. |
| Escenarios | Checking for os.environ assignments in the class body |
| Falla si | The assertion fails because 'os.environ' assignment is detected within the TransformersEngine.load() method, preventing safe parallel or isolated execution. |
| Pasa si | The assertion passes when the component delegates environment configuration to the caller or configuration object instead of side-effecting global state. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_28.py::test_no_global_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent reading from environment, only the explicit mutation that locks the global state during test execution.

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
| Condición | The `_post_with_retry` function in `client.py` uses `time.sleep` which is not injectable. |
| Estrategia | `static_ast` |
| Comprueba que | Checks that the implementation does not invoke global `time.sleep` directly, facilitating the use of a mockable sleeper/clock. |
| Escenarios | Verify `_post_with_retry` body for `time.sleep` calls |
| Falla si | The test fails because an AST analysis of `_post_with_retry` finds a `time.sleep` call, confirming the retry logic is coupled to the real system clock. |
| Pasa si | The test passes because `time.sleep` is no longer invoked directly within the retry loop, implying a dependency injection pattern (e.g., passing a sleeper function or time provider) is being used instead. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_29.py::test_retry_logic_avoids_time_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- This check only enforces the absence of the direct call, not the specific design of the replacement mechanism.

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
| Condición | The `fetchPeriods` and `handleCreate` functions inside `AccountingPeriodsPage` contain direct `fetch` calls to the API path. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of global `fetch` calls within component methods prevents dependency injection of the network gateway. |
| Escenarios | Check for the presence of 'fetch(' calls inside the component file. |
| Falla si | The assertion fails because an AST traversal finds `CallExpression` nodes matching `fetch(...)` with hard-coded string arguments, indicating the component is coupled to the global network transport. |
| Pasa si | The assertion passes because the component now consumes a service or hook (e.g., `useAccountingPeriods()`) for data operations, and direct `fetch` calls are absent from the component's internal scope. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_30.test.tsx::test_no_hardcoded_network_calls` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for hard-coded 'fetch' calls; does not enforce a specific service architecture pattern.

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
| Condición | The _post_with_retry function calls time.sleep directly instead of using an injectable clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis checks that no raw time.sleep calls exist in the retry loop, mandating a swappable interface. |
| Escenarios | Verify that the source code does not contain 'time.sleep' globally |
| Falla si | The test fails because the AST contains a call node to 'time.sleep' within the 'agents_service.agent_sql.client' module. |
| Pasa si | The test passes because all time-based waiting logic is delegated to a dependency-injected sleeper or clock component. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_31.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces the removal of time.sleep calls but does not dictate the signature of the replacement interface.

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
| Condición | The load() method performs direct assignments to os.environ, causing global side effects. |
| Estrategia | `static_ast` |
| Comprueba que | Checks that the load() method does not mutate the os.environ dictionary directly, ensuring isolation. |
| Escenarios | Analyze source code for os.environ assignments within the load method scope. |
| Falla si | The test fails because the load() method explicitly assigns values to os.environ['HF_HUB_OFFLINE'] or os.environ['TRANSFORMERS_OFFLINE']. |
| Pasa si | The test passes because these assignments are replaced by logic that configures the library dependencies via provided settings or configuration objects rather than environment globals. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_32.py::test_transformers_engine_no_global_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Static analysis cannot detect if os.environ is mutated via indirect wrappers or C-extensions, only explicit assignments.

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
- probe-029: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-032: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-033, probe-034, probe-035
