# Verification report — C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria

| | |
|---|---|
| **Investigación** | `C:\Users\Duck\Desktop\Taller\veraud\appdata\workspace\1373928788-Cesar-Sanchez-sof-Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-14T20:01:54+00:00 |
| **Suite** | `probe-c--users-duck-desktop-taller-veraud-appd-64dd3cca` — generador `testability-probe-0.1` |
| **Hallazgos recibidos** | 32 |
| **Verificaciones generadas** | 31 |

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
| Condición | The file 'app/api/journal-entries/route.ts' contains an 'import { prisma } from "@/lib/prisma"' statement, which violates the architectural boundary between the Route layer and the Persistence layer. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces that API route handlers do not directly reference the low-level Prisma client, requiring them to use service or repository abstractions instead. |
| Escenarios | Read the source code of the route file and parse it to check for imports matching the forbidden pattern. |
| Falla si | The test fails because the import declaration 'import { prisma } from "@/lib/prisma"' is found in the AST of the target file. |
| Pasa si | The test passes because the import has been removed or replaced with an abstraction (e.g., a service layer interface). |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_no_direct_prisma_import_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis check assumes standard ES module import syntax; aliased or dynamically required imports might bypass detection.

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
| Condición | An import statement for '@/lib/prisma' exists within 'app/api/cash-flow-statement/route.ts'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries prevent direct database client dependency in the API route layer. |
| Escenarios | Code analysis of route.ts imports |
| Falla si | The test fails because the Abstract Syntax Tree (AST) of the route file contains an ImportDeclaration node resolving to '@/lib/prisma'. |
| Pasa si | The test passes because the import statement is removed, confirming the route layer no longer directly depends on the persistence implementation. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks static imports, not dynamic imports via require().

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
| Condición | The file app/api/accounts/route.ts contains an 'import { prisma }' statement from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement requires that the Route layer does not directly consume database access primitives. |
| Escenarios | Search for 'import { prisma } from "@/lib/prisma"' in the route.ts file. |
| Falla si | The assertion fails because the import statement is present in the source code, indicating a coupling between the presentation layer and the database client. |
| Pasa si | The assertion passes because the direct import of the prisma client has been removed, signaling that the route now interacts with a service layer or abstraction. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_no_direct_prisma_dependency_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis check assumes standard file structure and import paths; it does not check if the variable 'prisma' is used if imported via an alias or other dynamic means.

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
| Condición | The file app/api/journal-entries/[id]/route.ts imports the prisma instance directly from @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the AST confirms that the route layer does not contain an ImportDeclaration specifying @/lib/prisma as the source. |
| Escenarios | Verify route.ts source code does not contain 'from "@/lib/prisma"' |
| Falla si | The test fails because the AST contains an import node that maps to the prohibited @/lib/prisma module. |
| Pasa si | The test passes because no import nodes matching the @/lib/prisma pattern are present in the parsed AST of the target file. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify runtime behavior, only the static structural dependency.
- Does not check if the prohibition extends to other layers if they were not specified in the finding components.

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
| Condición | The file app/api/accounting-periods/route.ts contains an import statement referencing '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural constraint verification: Route handlers must use service layers for database access, not direct database client imports. |
| Escenarios | Parse the AST of the file and inspect all ImportDeclaration nodes. |
| Falla si | The test fails because an 'ImportDeclaration' node was found with source '@/lib/prisma', confirming the forbidden dependency is present. |
| Pasa si | The test passes because no import node in the AST matches the '@/lib/prisma' module source, confirming adherence to the architectural boundary. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for the specific '@/lib/prisma' import path; aliased imports or dynamic requires are not covered.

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
| Condición | The file 'app/api/journal-entries/accounts/route.ts' imports the Prisma client directly from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement by verifying forbidden dependency imports using AST analysis. |
| Escenarios | Read 'app/api/journal-entries/accounts/route.ts' and assert no import statement exists that imports from '@/lib/prisma'. |
| Falla si | The test fails because the import statement 'import { prisma } from "@/lib/prisma"' is found in the AST of the target file, indicating a direct architectural violation. |
| Pasa si | The test passes because the import statement 'import { prisma } from "@/lib/prisma"' is no longer present, ensuring the Route layer decouples from the persistence layer. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks the specific file identified in the finding; does not monitor other potential routes that might also violate this rule.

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
| Condición | The file app/api/leaves/route.ts imports the Prisma client instance from @/lib/prisma |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundary by verifying that no import statement in the target file references the forbidden path '@/lib/prisma'. |
| Escenarios | Analysis of import declarations in app/api/leaves/route.ts |
| Falla si | The check fails because an import declaration matching 'from "@/lib/prisma"' or 'from "@/lib/prisma"' is found in the AST of the target file. |
| Pasa si | The check passes because no import statement in the target file imports the Prisma client, confirming dependency injection or abstraction is used instead. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_no_prisma_import_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks imports in the specified file; does not verify if indirect access through other internal modules occurs.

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
| Condición | Import of @/lib/prisma within app/api/executive-summary/route.ts |
| Estrategia | `static_ast` |
| Comprueba que | The Route layer must not import the database client directly, enforcing abstraction boundaries. |
| Escenarios | Scanning the AST of the target file to ensure no ImportDeclaration matches '@/lib/prisma'. |
| Falla si | The check FAILS if an AST node is found representing an import of '@/lib/prisma' within the file, indicating a direct coupling to the database layer. |
| Pasa si | The check PASSES when the AST analysis confirms that the '@/lib/prisma' path is absent from the file's import statements. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent transitive imports via other local files; only detects direct imports.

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
| Comprueba que | Architectural boundaries require that API routes access the database only through intermediate service layers. Importing the concrete Prisma client directly violates this. |
| Escenarios | Scan the imports of app/api/daily-book/route.ts for specific patterns. |
| Falla si | The test fails because the import statement 'from "@/lib/prisma"' is detected in the AST, indicating direct database access. |
| Pasa si | The test passes because the direct import is absent; the route is expected to rely on injected service interfaces or abstraction layers. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies direct imports of the specific prisma client path; it does not verify if the logic was correctly moved to a service layer.

<a id="hallazgo-10"></a>
## Hallazgo 10 — Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation states that the Route layer is prohibited from importing @/lib/prisma. The source code in app/api/orders/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client, violating the defined architectural boundary.

**Recomendación original:** Refactor the API route to interact with the database through an abstraction layer or service, removing the direct dependency on @/lib/prisma.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
| Condición | The file app/api/accounting/dashboard/route.ts contains an import statement for @/lib/prisma |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries prohibit direct database access in the API route layer. This check ensures the import statement is absent, forcing the use of a service layer. |
| Escenarios | Scanning the AST of the target route file for any import nodes originating from '@/lib/prisma'. |
| Falla si | The test fails because an AST node representing 'import { prisma } from "@/lib/prisma"' is detected in the source code. |
| Pasa si | The test passes because no import nodes matching the forbidden path are found, confirming the removal of direct database coupling. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_route_does_not_import_prisma_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not prevent transitive imports via intermediate files that might also violate the boundary; checks only the direct import.
- Relies on the static file path; renaming the file without updating this test would bypass the check.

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
| Condición | The `todayIsoUtc` function is defined within the route module and calls `new Date()` internally, preventing dependency injection or manual control over the 'today' reference date during testing. |
| Estrategia | `static_ast` |
| Comprueba que | The code under test contains an opaque, hard-coded dependency on the global `Date` object, making the result non-deterministic for testing scenarios that require specific historical or future dates. |
| Escenarios | Analysis of `todayIsoUtc` implementation to verify it captures `new Date()` directly. |
| Falla si | The check fails because an AST traversal finds a `new Date()` instantiation within `todayIsoUtc` that is not passed as an argument, confirming that the function is coupled to the system wall-clock. |
| Pasa si | The check passes when `todayIsoUtc` is refactored to accept an optional `Date` parameter (or a clock provider instance), indicating the logic is now controllable. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_is_controllable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static analysis detects the hard-coded dependency but does not enforce a specific refactoring pattern (like a factory or parameter injection), just that the dependency is no longer hidden.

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
| Condición | The component imports and executes 'new Date()' directly within its module-level functions or state initializers without an injectable provider. |
| Estrategia | `static_ast` |
| Comprueba que | Detects usage of the global 'Date' constructor in top-level or state-logic functions, which prevents time-mocking. |
| Escenarios | Scan the AST for 'new Date()' expressions within functions named 'todayIso', 'startOfYearIso', or 'startOfMonthIso'. |
| Falla si | The analysis finds hardcoded 'new Date()' calls in functions used for state initialization, making the component non-deterministic. |
| Pasa si | The component initializes state from props or an injected clock provider, and no 'new Date()' calls are found in these initialization functions. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_direct_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot detect dynamic injection patterns if the injection is obscured by complex obfuscation, but it reliably detects direct instantiation.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The component uses 'setTimeout' in 'useEffect' without an injectable scheduler or immediate execution parameter. |
| Estrategia | `static_ast` |
| Comprueba que | Detects usage of 'setTimeout' which forces asynchronous behavior in tests, leading to flaky test outcomes. |
| Escenarios | Scan the AST of 'useEffect' hooks in the component for any 'setTimeout' calls. |
| Falla si | The analysis identifies a 'setTimeout' call inside 'useEffect', confirming that the timing logic is not controlled or injected. |
| Pasa si | The component performs the data load directly or uses a test-controlled scheduler, meaning no 'setTimeout' is present in the effect. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_the_component_uses_settimeout_in_useeffect_witho_14` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- The check is limited to explicit 'setTimeout' calls; it will not detect if a third-party scheduler library is used, though it correctly flags the current pattern.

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
| Condición | The file app/api/balance-sheet/route.ts contains a top-level import of the 'prisma' singleton from '@/lib/prisma', which prohibits DI. |
| Estrategia | `static_ast` |
| Comprueba que | A testable architecture should not bind to a global singleton; it should allow passing a database client or interface through a constructor, factory, or helper function. |
| Escenarios | Analyzing the AST for 'import { prisma } from "@/lib/prisma"'. |
| Falla si | The test fails because the AST contains a top-level import statement for the 'prisma' singleton, indicating hard-coded dependency. |
| Pasa si | The test passes because the module-level 'prisma' import has been removed in favor of a pattern that accepts a dependency (e.g., via a helper or repository). |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only flags the presence of the import; it does not verify the architectural quality of the replacement DI pattern.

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
| Condición | The component directly invokes global 'fetch' for backend communication, lacking a prop-based dependency injection for product operations. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of concrete 'fetch' calls inside component methods (like handleSaveProduct or loadData) indicates a missing service abstraction layer. |
| Escenarios | Scanning the AST of the component for 'fetch(' string literals. |
| Falla si | The check fails because the component imports or uses the global fetch API directly inside its logic, making it impossible to substitute the data source without intercepting network requests. |
| Pasa si | The check passes when 'fetch' calls are absent in favor of a service layer interface (e.g., passing a service instance through props or a dedicated provider) that is called instead. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_component_has_no_direct_fetch_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This relies on static analysis of source code; if the component uses a wrapper that hides the 'fetch' call, this might need refinement to detect the abstraction instead.
- Does not enforce the quality of the service interface, only its structural presence.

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
| Condición | The module directly invokes the global `Date` constructor and `Date.now()` within the ReadableStream lifecycle instead of using an injected clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `new Date()` or `Date.now()` inside the GET handler signifies non-deterministic time dependency, preventing temporal control in tests. |
| Escenarios | Scan the AST of the GET function for `new Date()` calls used to generate connection timestamps.; Scan the AST of the GET function for `Date.now()` calls used in heartbeats. |
| Falla si | The test fails because it detects unauthorized references to the global `Date` object within the stream logic. |
| Pasa si | The test passes because the module has replaced global `Date` calls with an injected time provider or a parameter-driven mechanism, making the stream logic deterministic. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_clock_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may flag legitimate local uses of Date unrelated to the stream if they exist elsewhere in the file.
- Does not verify the actual behavior of the injected clock, only the absence of the ambient one.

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
| Condición | Direct instantiation of 'new Date().getFullYear()' within the request handler logic |
| Estrategia | `static_ast` |
| Comprueba que | The code uses the ambient system clock directly instead of a provided temporal dependency, preventing deterministic testing of default year calculations. |
| Escenarios | Static analysis of the source file searching for 'new Date().getFullYear()' call patterns. |
| Falla si | The test fails if the AST traversal identifies a direct call to 'new Date().getFullYear()' in the GET handler, indicating the logic is coupled to the system clock. |
| Pasa si | The test passes if the code is refactored to accept a year parameter or a time-provider dependency, removing the direct 'new Date()' call in the handler scope. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_accounting_periods_no_direct_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not detect clock usage if obfuscated through local variables or indirect helper functions outside the file scope.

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
| Condición | The `send` function in ScheduleDialogs.tsx relies on the global `fetch` API and is not configurable via props. |
| Estrategia | `static_ast` |
| Comprueba que | A testable component should accept dependency-injected services (like a fetcher/API client) via props instead of relying on a hard-coded local `send` function that calls global `fetch`. |
| Escenarios | Inspect the module-level scope of ScheduleDialogs.tsx for the `send` function declaration. |
| Falla si | The test fails if the AST confirms that the `send` function is defined within the module scope and uses the global `fetch` without any option to override the transport via component props. |
| Pasa si | The test passes if the `send` function is either moved out of the component file (allowing for dependency injection) or, preferably, the component props are updated to accept an optional fetcher dependency. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_schedule_dialogs_has_no_injected_fetcher` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the existence of the anti-pattern; it does not validate the runtime behavior of a specific mock framework.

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
| Condición | The component initializes state using 'new Date()' without any injection mechanism, hardcoding current time into the UI state. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' constructor call within the component body outside of a controlled provider or parameter binding. |
| Escenarios | Inspection of component body to confirm usage of non-deterministic global 'Date' object. |
| Falla si | The static analysis identifies an unparameterized instantiation of 'new Date()' used to derive component state, confirming time-dependency leakage. |
| Pasa si | The component refactors to accept a date/time object via context or props, removing the direct 'new Date()' call in the component body. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_accounting_page_time_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may flag other valid usages of 'new Date()' if not scoped strictly to state initialization.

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
| Condición | The script uses os.environ to fetch configuration and sys.argv for output path without abstraction |
| Estrategia | `static_ast` |
| Comprueba que | Checks if the module directly accesses global environment (os.environ) and filesystem (Path.write_text) within the script scope instead of an injectable interface |
| Escenarios | Analyze the AST of the script to verify if main logic interacts with global os.environ or direct filesystem writes |
| Falla si | The test fails because the AST contains calls to 'os.environ.get' and 'Path(...).write_text()' inside the global scope or un-injected functions. |
| Pasa si | The test passes because these global dependencies are replaced with parameters or a configuration/output handler injected into the functions. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_21.py::test_script_dependencies_are_not_hardcoded` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis checks for the presence of dangerous patterns, not their usage context, so it may flag benign usages if the pattern matches.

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
| Condición | The function getPresetRange relies exclusively on the ambient system clock via 'new Date()' without accepting an optional injection parameter. |
| Estrategia | `static_ast` |
| Comprueba que | A testable implementation must allow an optional 'now' parameter (Date) to override the internal system clock usage. |
| Escenarios | Inspect the signature of getPresetRange to confirm it lacks an injection parameter for the reference date. |
| Falla si | The assertion FAILS because the function signature only accepts a string argument, demonstrating that it lacks the required mechanism to accept a test-controlled date. |
| Pasa si | The assertion PASSES when the function signature is updated to accept an optional date parameter (e.g., now?: Date), which allows callers to substitute the ambient clock. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_22.test.tsx::test_get_preset_range_is_parameterized` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static AST analysis cannot verify that the internal logic correctly uses the injected date, only that the injection seam exists.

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
| Condición | The ModelState constructor instantiates its own threading.Lock without allowing injection of a synchronization primitive. |
| Estrategia | `static_ast` |
| Comprueba que | Checks if the constructor accepts an optional lock parameter to support dependency injection for concurrency testing. |
| Escenarios | Inspect the signature of ModelState.__init__. |
| Falla si | The check fails because ModelState.__init__ only takes 'warmup' as a keyword argument and explicitly performs `self.generation_lock = threading.Lock()` internally. |
| Pasa si | The check passes when the constructor signature accepts a `lock` parameter (e.g., `lock=None`) and uses it if provided, or defaults to `threading.Lock()`. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_23.py::test_model_state_constructor_injection_seam` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks the presence of a constructor injection seam; does not enforce the specific interface of the lock object.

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
| Condición | The `executeTransformation` function hardcodes `new Date()` within the database transaction, preventing date injection. |
| Estrategia | `static_ast` |
| Comprueba que | A function that generates business records (like Transformations) must accept a date argument to ensure determinism, rather than relying on the system clock via `new Date()`. |
| Escenarios | Inspection of the `executeTransformation` function body to confirm `new Date()` usage without a corresponding optional parameter. |
| Falla si | The static analysis detects a `new Date()` call within the `executeTransformation` transaction block, which indicates the logic remains coupled to the system wall-clock. |
| Pasa si | The static analysis confirms that the code now accepts a `date` parameter (e.g., `date?: Date`) or uses an injected Clock service, and the hardcoded `new Date()` call is absent from the transaction execution. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_24.test.tsx::test_transformation_date_is_controllable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot guarantee that a new optional parameter is properly used in all test cases, only that the hardcoded dependency is removed.

<a id="hallazgo-24"></a>
## Hallazgo 24 — Uncontrollable heartbeat timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
| Condición | GeminiHttpClient instantiates its own httpx.Client rather than accepting an injected client instance |
| Estrategia | `static_ast` |
| Comprueba que | The constructor of GeminiHttpClient should receive a pre-configured http client or factory to allow full dependency control, preventing internal hardcoded instantiation. |
| Escenarios | Check constructor signature for absence of an explicit client parameter. |
| Falla si | The test fails because the constructor of GeminiHttpClient contains a hardcoded call to `httpx.Client(...)`, confirming the client is non-injectable and cannot be replaced with a mock instance. |
| Pasa si | The test passes because the constructor or a factory now accepts an `httpx.Client` or equivalent interface, allowing callers to provide a controlled mock client for tests. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_26.py::test_gemini_http_client_constructor_hardcodes_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only confirms the presence of hardcoded instantiation, not the operational behavior of the client.

<a id="hallazgo-26"></a>
## Hallazgo 26 — Hard-coded filesystem and environment dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-27"></a>
## Hallazgo 27 — Uncontrollable retry delay

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic.

**Impacto:** Tests for retry behavior are forced to wait for real-time delays, increasing test suite execution time.

**Recomendación original:** Inject a sleeper or clock abstraction into the retry logic to allow tests to advance time or skip delays.

### Verificación probe-027

| Campo | Detalle |
|---|---|
| Condición | The `_post_with_retry` function makes direct calls to `time.sleep` instead of an injectable sleeper dependency. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of `time.sleep` calls inside the `_post_with_retry` function indicates a lack of dependency injection for timing, forcing real-time delays during tests. |
| Escenarios | Analyzing the source code of _post_with_retry to detect 'time.sleep' invocations. |
| Falla si | The assertion fails because the AST contains 'time.sleep' calls, confirming that retry logic is coupled to system time. |
| Pasa si | The assertion passes because the direct 'time.sleep' call has been replaced by a call to an injected sleeper object or provider, confirming the retry timing is now controllable. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_27.py::test_retry_logic_uses_injectable_sleeper` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis checks for the existence of the call, not the availability of an alternative interface.

<a id="hallazgo-28"></a>
## Hallazgo 28 — Hard-coded Network Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts).

**Impacto:** Requires complex network-level mocking (e.g., MSW) rather than simple unit-level dependency substitution.

**Recomendación original:** Extract the fetch logic into a service or repository and inject it as a dependency.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | The component directly invokes global 'fetch' within internal 'fetchPeriods' and 'handleCreate' methods. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'fetch' calls inside the component body prevents dependency injection and modular network substitution. |
| Escenarios | Static analysis of the component source code for native 'fetch' identifiers. |
| Falla si | The check fails because the 'fetch' keyword is detected as a function call within the file's AST, indicating direct coupling to the global network environment. |
| Pasa si | The check passes when the component is refactored to accept a repository or service interface (e.g., via props or a context hook), removing the direct 'fetch' call from the component logic. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_28.test.tsx::test_no_hardcoded_fetch_in_accounting_periods` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check identifies the violation via static analysis and cannot confirm the successful injection of a mock in future states, only the removal of the hard-coded dependency.

<a id="hallazgo-29"></a>
## Hallazgo 29 — Direct dependency on httpx and time.sleep

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance.

**Impacto:** Tests must rely on network access or monkeypatching to verify retry logic, making tests slow and brittle.

**Recomendación original:** Inject an HTTP client interface and a clock/sleeper interface into the client classes.

### Verificación probe-029

| Campo | Detalle |
|---|---|
| Condición | The `_post_with_retry` function contains a hard-coded dependency on `time.sleep` instead of accepting an injectable sleeper interface. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis detects the presence of the `time.sleep` call within the retry loop, which prevents test-time injection of a non-blocking or mockable time provider. |
| Escenarios | Scanning the source code of _post_with_retry for calls to 'time.sleep'. |
| Falla si | The check FAILS because the source code contains an explicit 'time.sleep' call inside the loop, indicating a hard-coded dependency on system time. |
| Pasa si | The check PASSES because 'time.sleep' has been replaced by a call to an injected sleeper object (e.g., 'sleeper.sleep'), removing the hard-coded dependency. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_29.py::test_post_with_retry_no_hardcoded_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for the presence of the built-in function call; cannot enforce a specific design pattern for the replacement interface.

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
| Condición | The load() method assigns values to os.environ['HF_HUB_OFFLINE'] and os.environ['TRANSFORMERS_OFFLINE']. |
| Estrategia | `static_ast` |
| Comprueba que | Detects usage of global environment mutation within the method body using AST analysis. |
| Escenarios | Verify that no assignment to os.environ occurs inside the load method. |
| Falla si | The test fails because the AST contains assignment nodes where the target is os.environ, confirming the hard-coded global state dependency. |
| Pasa si | The test passes because those hard-coded assignments have been moved to a configuration provider or external injection mechanism, removing the side-effect. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_30.py::test_transformers_engine_no_env_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Static analysis only detects presence; it does not confirm the existence of a substitute mechanism.

### Verificación probe-031

| Campo | Detalle |
|---|---|
| Condición | The TransformersEngine interacts with Path objects directly rather than via a filesystem gateway. |
| Estrategia | `static_ast` |
| Comprueba que | Check for direct instantiation or usage of Path objects inside the load method, indicating lack of an abstraction layer. |
| Escenarios | Analyze the load() method for 'Path(' or '.read_text(' calls. |
| Falla si | The test fails because direct Path instantiation is found within the logic, proving the method is coupled to the physical disk. |
| Pasa si | The test passes because these file operations are now delegated to an injected gateway/service, and direct Path calls are absent. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_31.py::test_the_transformersengine_interacts_with_path_objec_31` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection relies on standard Path class usage; aliased or wrapper imports might bypass this.

<a id="hallazgo-31"></a>
## Hallazgo 31 — Direct use of uncontrolled time and timer dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite.

**Impacto:** Tests for the realtime stream are forced to rely on real-time execution, making them slow, flaky, and unable to verify specific heartbeat logic or timestamp behavior deterministically.

**Recomendación original:** Introduce a timer/clock abstraction (e.g., a Clock interface) that can be injected into the route handler or the hub, allowing tests to provide a virtual clock or a mock timer.

### Verificación probe-032

| Campo | Detalle |
|---|---|
| Condición | Use of global setInterval or Date.now() within the ReadableStream start() callback |
| Estrategia | `static_ast` |
| Comprueba que | The presence of direct calls to global timer/clock functions within the ReadableStream constructor scope indicates a failure to inject a time-provider dependency. |
| Escenarios | Static analysis of the stream start method implementation |
| Falla si | The assertion fails because the AST scan detects occurrences of 'setInterval' or 'Date.now' within the 'start' method of the 'ReadableStream' object. |
| Pasa si | The assertion passes because the code has been refactored to use an injected clock/timer interface or provider, removing direct references to global timer APIs. |
| Prueba | `tests/test_da735c1f_0928_5eff_9b0b_94c7876cc593_32.test.tsx::test_no_direct_global_timer_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only flags direct usage; does not verify if the injected provider actually functions correctly.

<a id="hallazgo-32"></a>
## Hallazgo 32 — Direct dependency on system clock via new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object.

**Impacto:** Tests cannot reliably assert the behavior of the component for specific date ranges because the initial state is coupled to the execution time of the test.

**Recomendación original:** Refactor the component to accept a clock provider or pass the initial dates as props from a parent component that manages the time context.

### Verificación probe-033

| Campo | Detalle |
|---|---|
| Condición | Functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' instantiate 'new Date()' internally. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' calls within module-level initializer functions proves that the component is locked to system time and lacks a clock injection seam. |
| Escenarios | Verify AST nodes for function declarations that contain 'new Date()' calls |
| Falla si | The check fails because it detects 'new Date()' instantiations within the scope of helper functions, which are then used as direct initializers for 'useState'. |
| Pasa si | The check passes when these functions are either removed, refactored to accept a 'Date' object as a parameter, or replaced by a hook/provider that injects the current date. |
| Prueba | `tests/test_e14e7f51_db12_555f_b142_32b2a4f5a24d_33.test.tsx::test_no_direct_date_instantiation_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check does not verify if the injection mechanism is actually used by the parent, only that the direct coupling to the global Date constructor is removed.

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
- e8a17931-ab81-5fda-9165-af9176f5f40b: planning failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); no verification planned for this finding.
- 36ef754a-bcfc-566b-ad5c-396ab709fd2e: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- 68410e01-ab41-5454-a4b6-b8c51fd8067f: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- 0b28531c-db24-5a38-bd04-0c9c8f2ad2bf: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- adc77723-ccde-5cbd-984e-30f8a0b2aaf7: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- da735c1f-0928-5eff-9b0b-94c7876cc593: investigation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); generation relies on preloaded evidence.
- probe-010: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- probe-025: generation failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}).
- Test execution is disabled; results were not validated in this generation run.
- probe-030: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-010, probe-025
