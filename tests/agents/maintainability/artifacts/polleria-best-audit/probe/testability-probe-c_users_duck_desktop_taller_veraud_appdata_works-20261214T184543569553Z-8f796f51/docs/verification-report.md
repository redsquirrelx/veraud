# Verification report — C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria

| | |
|---|---|
| **Investigación** | `C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-14T18:45:43+00:00 |
| **Suite** | `probe-c--users-duck-desktop-taller-veraud-appd-8f796f51` — generador `testability-probe-0.1` |
| **Hallazgos recibidos** | 32 |
| **Verificaciones generadas** | 25 |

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
| Condición | The file app/api/cash-flow-statement/route.ts contains an import statement referencing @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural constraint: API route handlers must not import the database client directly, enforcing abstraction via service or repository layers. |
| Escenarios | Check imports in app/api/cash-flow-statement/route.ts for direct @/lib/prisma reference. |
| Falla si | The test fails because the AST contains a SourceImport node where the source path is '@/lib/prisma', indicating the prohibited dependency exists. |
| Pasa si | The test passes because no SourceImport node in the target file references '@/lib/prisma', confirming the dependency has been removed or refactored. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_no_prisma_import_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static imports; dynamic imports or require() calls are not covered.

<a id="hallazgo-3"></a>
## Hallazgo 3 — Prohibited direct dependency on Prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code in app/api/accounts/route.ts performs a direct import of 'prisma' from '@/lib/prisma' and executes database queries, which is explicitly forbidden by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer bypasses intended abstraction boundaries, complicating future architectural refactoring.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer, removing the direct dependency on @/lib/prisma.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-4"></a>
## Hallazgo 4 — Violation of Route layer import restriction

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md) states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/journal-entries/[id]/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client bypasses intended architectural layers, complicating future refactoring or migration efforts.

**Recomendación original:** Refactor the API route to interact with a service or domain layer instead of directly accessing the Prisma client.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-5"></a>
## Hallazgo 5 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting-periods/route.ts imports this module on line 2.

**Impacto:** Direct coupling between the Route layer and the persistence layer (Prisma) bypasses the intended service-oriented architecture, complicating future migrations or testing.

**Recomendación original:** Refactor the Route layer to interact with the database exclusively through the defined service layer (e.g., @/lib/services/accounting-period-closing.service) instead of importing @/lib/prisma directly.

### Verificación probe-004

| Campo | Detalle |
|---|---|
| Condición | The file app/api/accounting-periods/route.ts imports the @/lib/prisma module. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement preventing direct database access in the route layer. |
| Escenarios | Check imports in route.ts during build/CI |
| Falla si | The test fails because it finds a 'import { prisma } from "@/lib/prisma"' statement in the abstract syntax tree of the route file. |
| Pasa si | The test passes because no import statement matching the pattern '@/lib/prisma' is present in the source file, enforcing the use of service layer abstractions. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_4.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Requires access to the source file AST; does not verify if the service layer is actually used.

<a id="hallazgo-6"></a>
## Hallazgo 6 — Prohibited Import of @/lib/prisma in Route Layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly prohibits importing '@/lib/prisma' in the Route layer. The source code in 'app/api/journal-entries/accounts/route.ts' contains 'import { prisma } from "@/lib/prisma";', which is a direct violation.

**Impacto:** Direct coupling between the API Route layer and the persistence layer (Prisma), bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to use an intermediate service or repository layer to access data, removing the direct dependency on '@/lib/prisma'.

### Verificación probe-005

| Campo | Detalle |
|---|---|
| Condición | The file 'app/api/journal-entries/accounts/route.ts' imports the Prisma client directly from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of imports in the route layer ensures architectural boundary enforcement by failing if the forbidden module is imported. |
| Escenarios | Import of '@/lib/prisma' within the file. |
| Falla si | The test fails because the AST contains an ImportDeclaration node with source value '@/lib/prisma', confirming the architectural violation persists. |
| Pasa si | The test passes because the import is removed or replaced by a service/repository layer import, resulting in an AST devoid of the restricted import. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_5.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for the specific '@/lib/prisma' import path; aliased imports or indirect re-exports are not captured by this simple AST check.

<a id="hallazgo-7"></a>
## Hallazgo 7 — Route layer imports prohibited Prisma client

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' and uses it in the GET handler, which is explicitly forbidden by the project's architectural documentation.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing the intended abstraction or service layer.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly accessing the Prisma client.

### Verificación probe-006

| Campo | Detalle |
|---|---|
| Condición | The file app/api/leaves/route.ts imports from '@/lib/prisma' |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement: API routes must not have direct dependency on the Prisma client to ensure adherence to the service layer abstraction. |
| Escenarios | Static analysis of imports in app/api/leaves/route.ts |
| Falla si | The test fails when an AST traversal identifies an 'import' statement whose source matches '@/lib/prisma' or '/lib/prisma' within the file. |
| Pasa si | The test passes when no such import statement is present in the file, indicating the route now relies solely on service-layer abstractions. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_6.test.tsx::test_api_route_no_direct_prisma_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static imports; does not detect dynamic 'require' or 'import()' calls if used.
- Dependent on path alias configuration mapping to @/lib/prisma.

<a id="hallazgo-8"></a>
## Hallazgo 8 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly forbids this import in the Route layer, and the source code confirms its presence.

**Impacto:** Direct database access from the Route layer bypasses intended abstraction layers, increasing coupling between the API surface and the persistence layer.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer that adheres to the architectural boundaries.

### Verificación probe-007

| Campo | Detalle |
|---|---|
| Condición | The file app/api/executive-summary/route.ts contains an import statement for '@/lib/prisma' |
| Estrategia | `static_ast` |
| Comprueba que | Enforce architectural boundary by verifying that API route modules do not statically import the database client directly, which should be mediated through a service layer. |
| Escenarios | Check if any import path in the AST matches '@/lib/prisma' within the specified file |
| Falla si | The test fails because the AST contains an ImportDeclaration node pointing to '@/lib/prisma', confirming direct database access. |
| Pasa si | The test passes because no ImportDeclaration nodes in the file resolve to the prohibited path '@/lib/prisma', indicating the dependency has been removed. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_7.test.tsx::test_route_layer_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not catch dynamic imports or re-exports if they bypass the import naming convention; relies on the path string provided in the finding.

<a id="hallazgo-9"></a>
## Hallazgo 9 — Unauthorized import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' in app/api/daily-book/route.ts, which is explicitly prohibited by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the prisma client.

### Verificación probe-008

| Campo | Detalle |
|---|---|
| Condición | The file app/api/daily-book/route.ts contains an import statement for '@prisma/client' or '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforcement of architectural boundaries by forbidding database-layer imports in the route layer. |
| Escenarios | Check imports in the target file |
| Falla si | The static analysis finds an 'import { prisma } from "@/lib/prisma"' or equivalent, failing the test. |
| Pasa si | The file only imports from service/repository modules, causing the static analysis to pass. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_8.test.tsx::test_no_direct_database_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks direct imports, not dynamic 'require' calls or aliased exports.

<a id="hallazgo-10"></a>
## Hallazgo 10 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation states that the Route layer is prohibited from importing @/lib/prisma. The source code in app/api/orders/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client, violating the defined architectural boundary.

**Recomendación original:** Refactor the API route to interact with the database through an abstraction layer or service, removing the direct dependency on @/lib/prisma.

### Verificación probe-009

| Campo | Detalle |
|---|---|
| Condición | The file app/api/orders/route.ts contains an import statement for @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by preventing the API route from depending directly on the Prisma client library, requiring it to use abstraction layers instead. |
| Escenarios | Parse the source code of app/api/orders/route.ts to verify the absence of imports from the @/lib/prisma module. |
| Falla si | The assertion fails because the AST scan detects an 'ImportDeclaration' node importing from '@/lib/prisma'. |
| Pasa si | The assertion passes because the AST scan confirms that no 'ImportDeclaration' nodes reference the '@/lib/prisma' module, indicating the dependency has been removed or refactored. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_9.test.tsx::test_api_route_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for explicit imports. If @/lib/prisma is aliased or accessed via global scope injection (which is not observed here), this static check will not detect it.

<a id="hallazgo-11"></a>
## Hallazgo 11 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting/dashboard/route.ts performs this exact import.

**Impacto:** Direct coupling between the API route layer and the database access layer, violating the intended separation of concerns.

**Recomendación original:** Refactor the API route to interact with a service or domain layer that encapsulates database access, rather than importing the Prisma client directly.

### Verificación probe-010

| Campo | Detalle |
|---|---|
| Condición | The file app/api/accounting/dashboard/route.ts imports from @/lib/prisma, which violates architectural boundary constraints. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce that Route-layer components do not import database-level modules to ensure separation of concerns. |
| Escenarios | Parse the AST of app/api/accounting/dashboard/route.ts and verify the absence of any ImportDeclaration nodes pointing to '@/lib/prisma'. |
| Falla si | The static analysis identifies an import statement matching '@/lib/prisma' within the route file, causing the assertion to fail. |
| Pasa si | The import statement is removed or replaced with an abstraction (e.g., service layer), causing the static analysis assertion to pass. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_10.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check does not verify if the refactoring correctly maintains functionality, only that the structural dependency is removed.
- It assumes a standard TypeScript environment where imports are explicit.

<a id="hallazgo-12"></a>
## Hallazgo 12 — Uncontrollable Date Logic

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'todayIsoUtc' function is called when the 'hasta' query parameter is missing. Because it instantiates 'new Date()' internally, tests cannot simulate different 'today' dates to verify the balance sheet logic for past or future periods.

**Impacto:** Tests are coupled to the wall-clock time of the machine running the test suite.

**Recomendación original:** Refactor 'todayIsoUtc' to accept an optional 'date' parameter or inject a clock provider.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
| Condición | The component uses 'setTimeout' in 'useEffect' without a configurable scheduling seam. |
| Estrategia | `static_ast` |
| Comprueba que | Component uses hardcoded 'setTimeout' calls rather than a testable hook or injected scheduler. |
| Escenarios | Check 'useEffect' for 'setTimeout' patterns. |
| Falla si | AST analysis confirms presence of 'setTimeout' within a 'useEffect' hook, indicating the lack of an injectable/mockable timing mechanism. |
| Pasa si | The component uses a test-aware scheduling hook (e.g., useTimer, or synchronous execution) allowing test-time control over async loading trigger. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_direct_set_timeout` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not account for nested timers or obfuscated scheduling libraries.

<a id="hallazgo-14"></a>
## Hallazgo 14 — Hard-coded Database Dependency

**Severidad `high`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'GET' function performs database queries using the imported 'prisma' object. Since this object is a singleton/module-level instance, it cannot be swapped for a test-specific database or mock during unit testing.

**Impacto:** Tests require a live database connection, making them slow, stateful, and difficult to isolate.

**Recomendación original:** Inject the database client into the route handler or use a repository pattern to abstract the data access layer.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The file app/api/balance-sheet/route.ts imports the module-level singleton 'prisma' from '@/lib/prisma' |
| Estrategia | `static_ast` |
| Comprueba que | A testable module must not reference hard-coded global state dependencies like a singleton DB client, which prevents dependency injection. |
| Escenarios | Static analysis of imports in route.ts |
| Falla si | The test fails because it detects an 'import { prisma } from "@/lib/prisma"' statement in the source AST, indicating the dependency is hard-coded. |
| Pasa si | The test passes because the import is absent, implying the dependency is either passed via arguments or accessed through an abstraction that allows substitution. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_14.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the presence of the import and cannot verify that a valid DI mechanism is in place, only that the hard-coded dependency is absent.

<a id="hallazgo-15"></a>
## Hallazgo 15 — Direct dependency on API-coupled logic

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component performs product save operations (handleSaveProduct) without an injected service port. This couples the UI component to the concrete implementation of the product service, making it impossible to mock the network boundary at the component level.

**Impacto:** Tests cannot isolate the UI rendering from the backend service, requiring full integration tests or complex global mocking.

**Recomendación original:** Refactor the component to accept a product service instance via props or a context provider, allowing for the injection of a mock service during testing.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-16"></a>
## Hallazgo 16 — Uncontrollable ambient clock usage

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The stream generation logic relies on the system's ambient clock via `new Date()`. There is no mechanism to inject a mock clock or provide a fixed reference time, making it impossible to verify stream behavior at specific, reproducible timestamps.

**Impacto:** Verification of time-sensitive stream data is impossible, as the output depends on the non-deterministic wall clock.

**Recomendación original:** Inject a clock provider or pass the current time as an argument to the stream generation logic.

### Verificación probe-015

| Campo | Detalle |
|---|---|
| Condición | Direct instantiation of 'new Date()' inside the ReadableStream 'start' method. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' or 'Date.now()' indicates a direct dependency on the system clock rather than an injectable provider. |
| Escenarios | Analyze the AST of the GET function for direct references to global Date constructor or Date.now method. |
| Falla si | The check fails because an AST node representing 'new Date()' or 'Date.now()' is detected inside the route handler, confirming hardcoded ambient clock usage. |
| Pasa si | The check passes because all time-related logic has been moved to a provider or parameter, eliminating direct calls to the global Date object in the source code. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_15.test.tsx::test_no_ambient_clock_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot distinguish between legitimate Date usage and timestamp generation; it flags any usage of global Date as non-compliant with the goal of injection.

<a id="hallazgo-17"></a>
## Hallazgo 17 — Uncontrolled system clock dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The code reads the ambient system clock directly. Because there is no injected clock or time-provider parameter, tests cannot simulate different years to verify the logic for period boundaries, making the behavior non-deterministic relative to the test environment.

**Impacto:** Tests must rely on system-level clock manipulation (e.g., using fake timers or monkeypatching the global Date object) rather than standard dependency injection, which is fragile and non-idiomatic.

**Recomendación original:** Inject a clock service or accept an optional 'year' parameter that defaults to the current year only if not provided, or better, pass the current date as a dependency.

### Verificación probe-016

| Campo | Detalle |
|---|---|
| Condición | The component uses 'new Date().getFullYear()' directly, preventing temporal control in tests. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of a direct constructor call to the global Date object without dependency injection, coupling the logic to system time. |
| Escenarios | Check for 'new Date().getFullYear()' in the source file. |
| Falla si | The test fails because the AST contains a direct invocation of 'new Date().getFullYear()', confirming that the year is derived from the system clock at runtime. |
| Pasa si | The test passes because 'new Date()' has been removed from the logic, replaced by a parameter or injected time provider, allowing the year to be supplied by the caller. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_16.test.tsx::test_no_uncontrolled_system_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis detects the presence of the call but cannot verify if the developer has implemented a dependency injection pattern correctly.
- Does not track date usage beyond this specific component.

<a id="hallazgo-18"></a>
## Hallazgo 18 — Uncontrolled global fetch dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'send' function is defined locally and calls 'fetch' directly. There is no mechanism to inject a custom fetcher or transport, meaning tests cannot isolate the dialog logic from the network layer without global side effects.

**Impacto:** Tests are forced to rely on global environment manipulation (e.g., jest.spyOn(global, 'fetch')) rather than clean dependency injection, making tests brittle and harder to parallelize.

**Recomendación original:** Refactor the dialog components to accept an optional 'fetcher' or 'apiClient' dependency via props, defaulting to the global fetch if not provided.

### Verificación probe-017

| Campo | Detalle |
|---|---|
| Condición | The component contains a locally-defined top-level 'send' function that is used for network operations and cannot be injected via props. |
| Estrategia | `static_ast` |
| Comprueba que | The file exports React components (ScheduleDetailDialog, ScheduleForm, etc.) that perform network operations by calling the module-level 'send' function directly rather than using a dependency injection pattern for the network transport. |
| Escenarios | Analyze the AST of the module to verify that 'send' is defined in the same file and invoked within component event handlers. |
| Falla si | The test fails because the component functions are hard-coded to use the local 'send' function, which directly calls the global 'fetch', leaving no seam to override the behavior in unit tests. |
| Pasa si | The test passes because the components are refactored to receive a 'send' or 'fetcher' function as an optional prop, rendering the hard-coded 'send' function either unused or accessible for dependency injection. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_17.test.tsx::test_schedule_dialogs_lack_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis only identifies the presence of the hard-coded dependency and does not verify the effectiveness of the injection mechanism itself.

<a id="hallazgo-19"></a>
## Hallazgo 19 — Uncontrollable Time Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically.

**Impacto:** Tests are coupled to the execution time, leading to brittle test suites that fail when run at different times of the month or year.

**Recomendación original:** Inject a clock provider or accept the current date as a prop.

### Verificación probe-018

| Campo | Detalle |
|---|---|
| Condición | The component directly instantiates 'new Date()' for internal state calculation rather than consuming a provider or prop. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' in the component body demonstrates a lack of time-dependency injection, preventing deterministic tests. |
| Escenarios | Parse the component AST to ensure no direct call to 'new Date()' is present in the main component scope. |
| Falla si | The check fails because the component source contains a 'new Date()' instantiation at the top level of the module or component function, confirming tight coupling to the system clock. |
| Pasa si | The check passes because 'new Date()' is absent, and the component instead retrieves the time via an injected context provider or a passed-in property. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_18.test.tsx::test_no_direct_new_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct usage; does not verify if a valid DI pattern replaced it.

<a id="hallazgo-20"></a>
## Hallazgo 20 — Hardcoded Environment and Filesystem Dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem.

**Impacto:** The script cannot be tested in a CI/CD pipeline or isolated unit test environment without requiring a live database and filesystem access.

**Recomendación original:** Refactor 'main' to accept a database connection object and an output stream/buffer as arguments instead of constructing them internally.

### Verificación probe-019

| Campo | Detalle |
|---|---|
| Condición | The script 'extract_erp_modules.py' directly accesses 'os.environ' and 'sys.argv' inside the top-level 'main' control flow without an abstraction seam. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should accept configuration and IO streams as arguments to its execution function, rather than reading them from global 'os' and 'sys' state. |
| Escenarios | Static inspection of the module to verify that no 'main' function or entry point exists that accepts parameters for database credentials or output paths. |
| Falla si | The check fails because the code imports and uses 'os.environ' and 'sys.argv' directly within the execution path of the script, preventing dependency substitution. |
| Pasa si | The check passes when the script is refactored so that configuration and output destinations are passed as parameters to a callable function, allowing tests to inject mocks or buffers. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_19.py::test_script_dependencies_decoupled` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on static analysis of the source code and does not guarantee that the runtime behavior is fully decoupled, but confirms the lack of a primary injection seam.

<a id="hallazgo-21"></a>
## Hallazgo 21 — Hard-coded dependency on system clock

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way.

**Impacto:** Tests for dashboard reports are forced to rely on global state manipulation or are restricted to testing only the current date.

**Recomendación original:** Refactor 'getPresetRange' to accept an optional 'now' parameter (a Date object or timestamp) that defaults to 'new Date()' if not provided.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-22"></a>
## Hallazgo 22 — Hard-coded threading primitives in ModelState

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación probe-021

| Campo | Detalle |
|---|---|
| Condición | The ModelState class hard-codes its threading.Lock and does not accept a thread factory for background loading, preventing synchronization control during tests. |
| Estrategia | `static_ast` |
| Comprueba que | The constructor of ModelState initializes threading.Lock and references threading.Thread directly, lacking optional constructor arguments to override these primitives. |
| Escenarios | Static inspection of ModelState.__init__ signature and body to verify absence of injection points. |
| Falla si | The check fails because the constructor uses `threading.Lock()` directly without allowing a lock instance to be passed as an argument, and the lifespan manager hard-codes `threading.Thread` instantiation. |
| Pasa si | The check passes when ModelState's __init__ is updated to accept an optional `lock` object and the `lifespan` manager accepts an injected or configurable thread-creation mechanism. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_21.py::test_model_state_thread_primitives_are_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only verifies the existence of an injection point in the source code via AST analysis; it does not verify the behavioral correctness of the injected primitives.

<a id="hallazgo-23"></a>
## Hallazgo 23 — Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación probe-022

| Campo | Detalle |
|---|---|
| Condición | The `executeTransformation` and `registerTransformation` functions instantiate `new Date()` internally instead of accepting a configurable clock or date provider. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `new Date()` within the function bodies prevents external injection of a test clock, forcing real-time execution in all test scenarios. |
| Escenarios | Inspect the source code for direct 'new Date()' calls in the identified transformation functions. |
| Falla si | The test fails because the AST contains 'new Date()' expressions within the transformation functions, confirming the hardcoded time dependency persists. |
| Pasa si | The test passes once the functions are refactored to either accept a date argument or use an injected clock service, removing the hardcoded 'new Date()' invocation. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_22.test.tsx::test_transformation_functions_avoid_hardcoded_date` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the existence of the anti-pattern; it does not validate the correctness of any specific DI or clock-mocking replacement implementation.

<a id="hallazgo-24"></a>
## Hallazgo 24 — Uncontrollable heartbeat timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación probe-023

| Campo | Detalle |
|---|---|
| Condición | Use of raw NodeJS global.setInterval inside the GET handler |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a direct call to setInterval indicates the heartbeat timing is hard-coded and cannot be bypassed or controlled by dependency injection. |
| Escenarios | Inspect the source code for direct references to the global setInterval function. |
| Falla si | The test fails because it finds a direct invocation of setInterval, confirming that the heartbeat timing is hard-coded and not controllable via an injected scheduler. |
| Pasa si | The test passes because the code now utilizes a timer factory or scheduler injected into the component, removing the direct dependency on the global setInterval function. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_23.test.tsx::test_no_direct_set_interval_in_realtime_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects presence; it does not verify if the injected mechanism effectively manages time in actual runtime.
- Does not check if the new mechanism is correctly implemented, only that the hard-coded one is removed.

<a id="hallazgo-25"></a>
## Hallazgo 25 — Uninjectable HTTP client

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance.

**Impacto:** Testing network failure scenarios requires complex transport-level mocking rather than simple client substitution.

**Recomendación original:** Allow the injection of an httpx.Client instance or a factory for the client in the constructor.

### Verificación probe-024

| Campo | Detalle |
|---|---|
| Condición | The GeminiHttpClient and GroqHttpClient classes instantiate their own internal httpx.Client instead of accepting an injected client instance. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `httpx.Client(...)` instantiation inside the `__init__` method confirms that the client is tightly coupled and not substitutable. |
| Escenarios | Initialize GeminiHttpClient and GroqHttpClient and check if client attribute is hardcoded or injected. |
| Falla si | The oracle fails because the `__init__` method contains an explicit `httpx.Client(...)` call, preventing the injection of a mock client for testing. |
| Pasa si | The oracle passes because the `__init__` method accepts an optional `client` parameter (or factory), allowing dependency injection of a mock client. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_24.py::test_http_client_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on AST inspection to identify hardcoded instantiation. It does not verify the behavioral correctness of the injection, only the architecture.

<a id="hallazgo-26"></a>
## Hallazgo 26 — Hard-coded filesystem and environment dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación probe-025

| Campo | Detalle |
|---|---|
| Condición | The TransformersEngine hard-codes environment variables and direct filesystem access in its 'load' method, preventing dependency injection of a mock filesystem or custom settings. |
| Estrategia | `static_ast` |
| Comprueba que | Checks that the component's load logic does not perform global environment mutations or hard-coded filesystem access that cannot be overridden by the constructor's settings object. |
| Escenarios | Inspect the load method for os.environ assignments and absolute/hard-coded path resolution. |
| Falla si | The test fails because the code directly executes 'os.environ' assignments and uses 'Path' directly on internal settings, rather than delegating file access to a provided adapter. |
| Pasa si | The test passes because the engine now accepts a filesystem port/interface in its constructor, delegating all environment settings and I/O operations to an injectable collaborator. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_25.py::test_engine_load_dependencies_are_abstracted` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Static analysis cannot verify the behavior of the injected adapter itself, only that direct global/filesystem access in the engine has been removed.

<a id="hallazgo-27"></a>
## Hallazgo 27 — Uncontrollable retry delay

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic.

**Impacto:** Tests for retry behavior are forced to wait for real-time delays, increasing test suite execution time.

**Recomendación original:** Inject a sleeper or clock abstraction into the retry logic to allow tests to advance time or skip delays.

### Verificación probe-026

| Campo | Detalle |
|---|---|
| Condición | The _post_with_retry function calls time.sleep directly |
| Estrategia | `static_ast` |
| Comprueba que | The function must not contain calls to time.sleep, as this prevents test acceleration. |
| Escenarios | Inspect the AST of _post_with_retry to detect presence of time.sleep calls |
| Falla si | The assertion fails because an AST node representing a call to 'time.sleep' is found within the source code of the function. |
| Pasa si | The assertion passes because the AST traversal finds no 'time.sleep' invocations, implying the delay is either removed or delegated to an injectable dependency. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_26.py::test_no_hardcoded_sleep_in_retry` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the injection mechanism is correctly implemented, only that the direct global dependency is removed.

<a id="hallazgo-28"></a>
## Hallazgo 28 — Hard-coded Network Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts).

**Impacto:** Requires complex network-level mocking (e.g., MSW) rather than simple unit-level dependency substitution.

**Recomendación original:** Extract the fetch logic into a service or repository and inject it as a dependency.

### Verificación probe-027

| Campo | Detalle |
|---|---|
| Condición | The component directly invokes global 'fetch' to access '/api/accounting-periods' inside its local 'fetchPeriods' function. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce the removal of direct external-network 'fetch' calls in favor of an injected service dependency. |
| Escenarios | Scan the component for the literal call to 'fetch' within the component scope. |
| Falla si | The test fails because the component contains an AST node for 'fetch' with a URL literal inside the 'fetchPeriods' function, proving network dependency is hard-coded. |
| Pasa si | The test passes because 'fetch' calls are replaced by a call to an injected service, removing the direct global reference or enabling its interception via standard DI patterns. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_27.test.tsx::test_no_hardcoded_network_fetch` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may flag other fetches if present; strictly scoped to the component's identified logic.
- Does not verify the quality of the replacement DI mechanism.

<a id="hallazgo-29"></a>
## Hallazgo 29 — Direct dependency on httpx and time.sleep

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance.

**Impacto:** Tests must rely on network access or monkeypatching to verify retry logic, making tests slow and brittle.

**Recomendación original:** Inject an HTTP client interface and a clock/sleeper interface into the client classes.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | Usage of time.sleep inside the retry loop instead of an injected clock or sleep dependency. |
| Estrategia | `static_ast` |
| Comprueba que | The function _post_with_retry directly calls time.sleep, preventing synchronous or high-speed testing of retry logic. |
| Escenarios | Code analysis of _post_with_retry function body |
| Falla si | The check fails because an Abstract Syntax Tree search finds 'time.sleep' being invoked within the retry loop logic. |
| Pasa si | The check passes because 'time.sleep' is replaced by a call to an injected provider or clock object, removing the hard-coded dependency. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_28.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Only checks for the presence of time.sleep in the module scope; does not verify if a better interface is implemented.

<a id="hallazgo-30"></a>
## Hallazgo 30 — Hard-coded environment and filesystem dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación probe-030

| Campo | Detalle |
|---|---|
| Condición | The load() method uses pathlib.Path to read files directly from the filesystem, preventing mock substitution. |
| Estrategia | `static_ast` |
| Comprueba que | The method should rely on an injected filesystem gateway or abstract provider instead of direct Path instances. |
| Escenarios | Verify that load() does not instantiate or invoke methods on Path objects directly. |
| Falla si | The test fails if Path() or .read_text() is invoked directly inside the load() method, demonstrating hard-coded filesystem dependency. |
| Pasa si | The test passes if the method interacts with an abstract interface (e.g., self._settings.gateway.read_adapter_config()) instead of reaching into the local filesystem. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_30.py::test_the_load_method_uses_pathlib_path_to_read_files__30` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not catch indirect access via utility modules or imported functions that perform I/O.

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

### Verificación probe-032

| Campo | Detalle |
|---|---|
| Condición | Existence of hardcoded 'new Date()' calls within module-level initializer functions (todayIso, startOfYearIso, startOfMonthIso) |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis reveals that these functions are coupled to the system clock at the module level, preventing injection of a deterministic time source. |
| Escenarios | Scanning the AST for 'new Date()' expressions within functions marked as initializers (todayIso, startOfYearIso, startOfMonthIso). |
| Falla si | The check fails because it identifies direct 'new Date()' calls in the top-level scope of the page component, confirming the component is statically coupled to the wall-clock time. |
| Pasa si | The check passes when these initializers are either replaced by dependency-injected clock providers or when the component derives its time-state from props, removing the hardcoded global dependency. |
| Prueba | `tests/test_e14e7f51_db12_555f_b142_32b2a4f5a24d_32.test.tsx::test_no_direct_date_initializers` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for presence of the pattern, not the efficacy of the refactor if replaced with another global singleton.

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
- 0e9cdece-c5df-5909-a428-9967c3649cbf: planning failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); no verification planned for this finding.
- 244fd479-3b73-5f07-861e-d4640c59b771: planning failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); no verification planned for this finding.
- 1139f919-9efe-59e3-b65b-e5dc975ac79f: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- 7dc9e7c2-cd7b-53aa-92ab-37ef8b83296b: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- b06c9b34-f049-5d85-bbcc-9bb056a93fe0: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- probe-001: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-003: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-011: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-012: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-020: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-029: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-031: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- Test execution is disabled; results were not validated in this generation run.
- probe-025: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-028: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-001, probe-003, probe-011, probe-012, probe-020, probe-029, probe-031
