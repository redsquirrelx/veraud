# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-17T22:10:04+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-0e984fd6` — generador `testability-probe-0.1` |
| **Hallazgos recibidos** | 32 |
| **Verificaciones generadas** | 34 |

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
| Condición | The file 'app/api/journal-entries/route.ts' directly imports and uses the '@lib/prisma' module. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural separation by ensuring API routes do not directly depend on the database persistence layer. |
| Escenarios | Inspect the AST of app/api/journal-entries/route.ts to verify the absence of imports from '@/lib/prisma'. |
| Falla si | The static analysis finds an import statement matching 'import { prisma } from "@/lib/prisma"', indicating the architectural boundary is violated. |
| Pasa si | The static analysis confirms no 'import' declaration in the file references '@/lib/prisma', satisfying the isolation requirement. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static imports; does not account for dynamic 'require' or other indirect access patterns if used.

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
| Comprueba que | Enforces architectural boundary by verifying that the route handler does not directly depend on the persistence layer (Prisma client instance). |
| Escenarios | Import of @/lib/prisma found in route handler source code. |
| Falla si | The test fails because it finds an ImportDeclaration node in the AST where the source module string is '@/lib/prisma'. |
| Pasa si | The test passes because no such import exists, indicating the component now consumes a service or repository abstraction instead of the global prisma client. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for direct import. If the dependency is aliased or dynamically required via other means, this static check may not catch it.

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
| Condición | Direct import statement of '@prisma/client' or '@/lib/prisma' in app/api/accounts/route.ts |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundaries by ensuring the API layer does not directly reference database infrastructure (Prisma). |
| Escenarios | Check that no 'import ... from "@/lib/prisma"' exists in the route file source code. |
| Falla si | The test fails because the AST search identifies an import declaration that imports 'prisma' from '@/lib/prisma', confirming the prohibited coupling. |
| Pasa si | The test passes because the import statement is absent (the code has been refactored to use a repository or service abstraction layer). |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only covers the specific file mentioned; other routes might still have the same violation.
- It relies on the import path string; if the path is aliased or modified, this check needs updates.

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
| Comprueba que | Enforces that the API route layer does not bypass the service/domain layer by directly importing the database client. |
| Escenarios | Check imports in app/api/journal-entries/[id]/route.ts |
| Falla si | The assertion fails because an ImportDeclaration referencing '@/lib/prisma' is detected within the file's AST. |
| Pasa si | The assertion passes because the AST contains no import statements matching the forbidden '@/lib/prisma' module path. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_layer_avoids_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on specific import path naming conventions and will not detect indirect access via intermediate layers if they were also improperly placed.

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
| Condición | The file app/api/accounting-periods/route.ts imports the '@lib/prisma' module, which is an architectural violation. |
| Estrategia | `static_ast` |
| Comprueba que | The file must not contain an 'import' statement where the source string resolves to '@/lib/prisma'. |
| Escenarios | Read source file via fs, parse AST, and verify no ImportDeclaration exists with source value '@/lib/prisma'. |
| Falla si | The assertion fails because an ImportDeclaration referencing '@/lib/prisma' is identified in the AST of the target route file. |
| Pasa si | The assertion passes because the AST walk confirms no import statement targets the prohibited prisma client location, indicating the component now interacts with the database solely through allowed service abstractions. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_route_layer_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check relies on the import string literal remaining unchanged; it does not analyze indirect imports or dynamic require calls.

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
| Condición | The file app/api/journal-entries/accounts/route.ts contains an import declaration targeting the path '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement: API Route handlers must not import the Prisma client instance directly. |
| Escenarios | Analyze the source file to detect forbidden import strings. |
| Falla si | The test fails because it finds a 'from "@/lib/prisma"' import statement in the source AST, confirming the prohibited dependency exists. |
| Pasa si | The test passes because no import matching the pattern '@/lib/prisma' is detected in the AST, indicating the dependency has been removed. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_no_prisma_import_in_route_layer` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for the import statement itself; does not verify if an alternative service layer is actually used.
- Relies on the file path matching the specific route component mentioned in the finding.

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
| Condición | Import of '@/lib/prisma' in app/api/leaves/route.ts |
| Estrategia | `static_ast` |
| Comprueba que | Enforces the architectural boundary by verifying that the API layer does not directly import the database client. |
| Escenarios | Parse app/api/leaves/route.ts for any import statement containing '@/lib/prisma' |
| Falla si | The test fails because an 'import { prisma } from "@/lib/prisma"' statement is detected in the file source code. |
| Pasa si | The test passes because no import statement in the file matches the prohibited '@/lib/prisma' path. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_no_prisma_import_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not check for dynamic imports (e.g., require) or aliased imports if they use different path syntaxes.
- Only checks the specific file identified in the evidence.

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
| Condición | The file app/api/executive-summary/route.ts contains an 'import { prisma } from "@/lib/prisma"' statement. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement by scanning source code imports. |
| Escenarios | Static analysis of the route.ts file |
| Falla si | The oracle finds an import declaration matching the database client path, failing the test. |
| Pasa si | The oracle confirms no such import exists, indicating the logic has been decoupled or moved to a service layer, passing the test. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_route_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is limited to the specific file listed; it does not crawl the entire dependency graph for transitive leaks.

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
| Condición | The file app/api/daily-book/route.ts contains an import statement referencing @/lib/prisma. |
| Estrategia | `static_ast` |
| Comprueba que | Route layer components must not directly import the prisma client to maintain separation of concerns. |
| Escenarios | Scan file imports for '@/lib/prisma' or '@prisma/client' usage |
| Falla si | The static analysis identifies an import statement matching the prohibited database client path, causing the test to fail. |
| Pasa si | The import statement is removed or replaced with an abstraction, causing the static analysis to pass. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_route_layer_does_not_import_prisma_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify runtime behavior, only enforces the structural constraint via static analysis.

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
| Condición | The file app/api/orders/route.ts directly imports the prisma client. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries require that API routes communicate with persistence layers via service abstractions rather than direct database client access. |
| Escenarios | Static analysis of imports in route file |
| Falla si | Assertion fails when the AST walker finds an 'ImportDeclaration' referencing '@/lib/prisma'. |
| Pasa si | Assertion passes when the AST walker verifies that '@/lib/prisma' is not present in the import graph of the target file. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_route_no_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects direct imports; requires refactoring to an abstraction to pass.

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
| Condición | Import declaration of '@lib/prisma' within 'app/api/accounting/dashboard/route.ts' |
| Estrategia | `static_ast` |
| Comprueba que | The API route layer must remain decoupled from the database layer (Prisma) by forbidding direct imports of the shared Prisma client. |
| Escenarios | Static analysis of the route file imports. |
| Falla si | The test fails because the AST contains an import declaration matching 'from "@/lib/prisma"' or 'from "lib/prisma"'. |
| Pasa si | The test passes because no import statements in the file reference the prohibited database client module. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_route_no_prisma_import_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for direct static imports, not dynamic 'require()' calls if used.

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
| Condición | The `todayIsoUtc` function in `app/api/balance-sheet/route.ts` is a private, non-parameterized function that performs an unconditional internal `new Date()` instantiation. |
| Estrategia | `static_ast` |
| Comprueba que | The API endpoint lacks a configurable seam for time, making it impossible to test balance sheets for dates other than 'today'. |
| Escenarios | Inspect the file to ensure the date calculation is either moved to a dependency-injected utility or accepts an optional date argument. |
| Falla si | The oracle fails if `todayIsoUtc` remains a hard-coded function call that lacks parameters, or if the `GET` route handler does not allow for a date-injection mechanism (e.g., passing a date object or mock provider). |
| Pasa si | The oracle passes if the date logic is extracted into a provider or the handler is refactored to accept an optional date parameter, eliminating the reliance on a global wall-clock instantiation within the business logic. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis confirms existence of the dependency but cannot execute the logic itself.
- Does not verify if the injected clock works correctly, only that the hard-coded dependency is removed.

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
| Condición | Component directly invokes 'new Date()' for state initialization without injection. |
| Estrategia | `static_ast` |
| Comprueba que | Detects usage of global ambient 'new Date()' constructors inside initializer functions which prevents date-range control in unit tests. |
| Escenarios | Static scan of page.tsx identifying 'new Date()' calls in 'todayIso', 'startOfYearIso', and 'startOfMonthIso'. |
| Falla si | The test fails because the AST contains 'new Date()' expressions in the module-level or component-scope helper functions, confirming reliance on the system clock. |
| Pasa si | The test passes because these functions are replaced by prop-injected defaults or a clock-provider interface that returns deterministic values. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_ambient_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only catches instantiation, not usage. Cannot verify that injected dates are actually used logic-wide.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | Component uses 'setTimeout' in 'useEffect' for side-effect initiation without an injection seam. |
| Estrategia | `static_ast` |
| Comprueba que | Detects use of global 'setTimeout' which forces tests to use real-time timers or 'act()' flushes, preventing deterministic execution of the 'load' sequence. |
| Escenarios | Static scan of page.tsx identifying the 'setTimeout' usage within the 'useEffect' hook. |
| Falla si | The test fails because the AST identifies an explicit call to the global 'setTimeout' within the useEffect hook body. |
| Pasa si | The test passes because 'setTimeout' has been abstracted behind a controlled scheduling prop or an injected effect handler. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_component_uses_settimeout_in_useeffect_for_side__14` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not distinguish between legitimate browser-native timers and problematic ones that should be injected; assumes all 'setTimeout' in this component's effect is a testability issue.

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
| Condición | The component directly imports the singleton 'prisma' instance instead of accepting an injected client. |
| Estrategia | `static_ast` |
| Comprueba que | A module-level import of the 'prisma' client from '@/lib/prisma' indicates a hard-coded coupling to a global singleton database client, preventing dependency injection or mocking. |
| Escenarios | Scan the imports of app/api/balance-sheet/route.ts for the presence of the prisma singleton import. |
| Falla si | The assertion fails because an 'import { prisma } from "@/lib/prisma"' statement is present in the source code. |
| Pasa si | The assertion passes because the 'prisma' singleton import is removed and replaced by a parameter-injected or context-provided database client. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the presence of the problematic import; it does not check if the dependency is correctly injected or used safely in all possible architectural configurations.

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
| Condición | The component directly invokes global 'fetch' within event handlers (handleSaveProduct, handleToggleProductStatus) instead of utilizing an injected service dependency. |
| Estrategia | `static_ast` |
| Comprueba que | Presence of 'fetch' calls within component methods indicates tight coupling to the network layer, preventing dependency injection for testing. |
| Escenarios | Inspect the AST of the component for usage of the global 'fetch' identifier inside async functions. |
| Falla si | The assertion fails because 'fetch' is used directly within 'handleSaveProduct', 'handleToggleProductStatus', or 'loadData', indicating a hard dependency on the network boundary. |
| Pasa si | The assertion passes if the component instead invokes methods on a service object or context provided via props or a dependency injection container. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_component_avoids_global_fetch_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Cannot verify the interface of an injected service if it doesn't exist yet; it only detects the direct usage of global fetch.
- Requires static analysis of the source file; does not account for runtime monkey-patching of global fetch.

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
| Condición | The `GET` handler in `app/api/realtime/route.ts` calls `new Date()` or `Date.now()` directly instead of using an injectable clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | The code must not invoke global `Date` constructors or methods within the `ReadableStream` start or heartbeat logic, forcing reliance on a clock interface. |
| Escenarios | Static analysis of the route handler source code |
| Falla si | The test fails because the AST contains `CallExpression` nodes matching `new Date()` or `Date.now()` within the `start()` method or `setInterval` callback. |
| Pasa si | The test passes because all time-related values are provided via an injected dependency or an abstraction that can be mocked. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural pattern; it does not verify the behavioral impact of the change.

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
| Condición | The GET handler in app/api/accounting-periods/route.ts contains a hardcoded dependency on 'new Date().getFullYear()', preventing deterministic testing. |
| Estrategia | `static_ast` |
| Comprueba que | Detects the presence of 'new Date().getFullYear()' as a default value provider within the source code. |
| Escenarios | Scanning the AST of the GET function for instantiation of the Date object and calling getFullYear() on it. |
| Falla si | The static analysis finds the expression 'new Date().getFullYear()' inside the GET function, confirming the hardcoded ambient dependency. |
| Pasa si | The analysis confirms the removal of the direct 'new Date()' call in favor of a parameter or an injected service, indicating the dependency is now controlled. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_no_ambient_clock_in_accounting_periods` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is static and cannot detect if a developer performs an equivalent anti-pattern via a different mechanism not involving the Date object.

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
| Condición | The 'send' function is defined at the module level within ScheduleDialogs.tsx, binding it to the global fetch environment without dependency injection capability. |
| Estrategia | `static_ast` |
| Comprueba que | A testable architecture should provide a seam (e.g., via component props or a context provider) to inject transport logic. The presence of a hard-coded 'send' function in the module scope indicates a lack of such a seam. |
| Escenarios | Code analysis of ScheduleDialogs.tsx |
| Falla si | The oracle parses the module AST and finds a 'send' function declaration that directly calls the global 'fetch' API without accepting a fetcher dependency as an argument or context. |
| Pasa si | The oracle confirms that the 'send' function has been either moved to a dependency injection container or converted into an injectable prop/hook, removing the module-level coupling to global 'fetch'. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_module_level_send_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the presence of the hard-coded function; it does not enforce the specific refactoring choice (e.g., hook vs. prop) beyond eliminating the global module-level binding.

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
| Condición | The component initializes state using 'new Date()' without any dependency injection or prop override mechanism, locking the UI to the current system time. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of 'new Date()' in the component body during render prevents deterministic control of the time period in test environments. |
| Escenarios | Analyze component source code for usage of 'new Date()' within the component function scope. |
| Falla si | The test fails because the component source code contains a direct 'new Date()' instantiation at the top level of the functional component. |
| Pasa si | The test passes if the component is refactored to receive the current date or clock provider via props or context, removing the 'new Date()' call. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_no_ambient_clock_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check identifies the violation through AST inspection; it does not verify if a specific mock library works.

<a id="hallazgo-20"></a>
## Hallazgo 20 — Hardcoded Environment and Filesystem Dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem.

**Impacto:** The script cannot be tested in a CI/CD pipeline or isolated unit test environment without requiring a live database and filesystem access.

**Recomendación original:** Refactor 'main' to accept a database connection object and an output stream/buffer as arguments instead of constructing them internally.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-21"></a>
## Hallazgo 21 — Hard-coded dependency on system clock

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way.

**Impacto:** Tests for dashboard reports are forced to rely on global state manipulation or are restricted to testing only the current date.

**Recomendación original:** Refactor 'getPresetRange' to accept an optional 'now' parameter (a Date object or timestamp) that defaults to 'new Date()' if not provided.

### Verificación probe-021

| Campo | Detalle |
|---|---|
| Condición | The function 'getPresetRange' lacks an optional argument to override the default 'new Date()' ambient dependency. |
| Estrategia | `static_ast` |
| Comprueba que | A testable function should accept a 'now' (or similar) parameter, defaulting to 'new Date()' to maintain backward compatibility while allowing override. |
| Escenarios | Check function signature of 'getPresetRange' |
| Falla si | The assertion fails because 'getPresetRange' accepts only the 'preset' parameter, with no facility to inject an arbitrary base date, forcing reliance on the global system clock. |
| Pasa si | The assertion passes because 'getPresetRange' signature now includes an optional second parameter (e.g., 'now?: Date'), allowing the caller to define the reference date deterministically. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_21.test.tsx::test_get_preset_range_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces the design pattern of dependency injection, not its implementation details.

<a id="hallazgo-22"></a>
## Hallazgo 22 — Hard-coded threading primitives in ModelState

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación probe-022

| Campo | Detalle |
|---|---|
| Condición | ModelState hard-codes threading.Lock and threading.Thread, preventing dependency injection of mock synchronization or execution primitives. |
| Estrategia | `static_ast` |
| Comprueba que | The ModelState constructor directly instantiates threading.Lock and does not accept a thread factory or sync primitive as arguments. |
| Escenarios | Static inspection of ModelState.__init__ source code. |
| Falla si | The assertion fails because ModelState.__init__ contains hard-coded calls to threading.Lock() and no mechanism is provided to inject a substitute. |
| Pasa si | The assertion passes when ModelState.__init__ is refactored to accept optional threading primitives (e.g., via dependency injection), demonstrating that the internal lock is no longer rigid/hard-coded. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_22.py::test_model_state_lacks_concurrency_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies the constructor signature and implementation; it does not verify the runtime behavior of the injected primitives.

<a id="hallazgo-23"></a>
## Hallazgo 23 — Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación probe-023

| Campo | Detalle |
|---|---|
| Condición | The `executeTransformation` function directly instantiates `new Date()` instead of accepting an injectable clock or timestamp. |
| Estrategia | `static_ast` |
| Comprueba que | A testable function should not contain hardcoded references to the system time; it must accept a timestamp or clock provider as a parameter (or via DI) to allow deterministic testing of historical transactions. |
| Escenarios | Parse `executeTransformation` AST to identify `new Date()` calls. |
| Falla si | The assertion fails because an AST traversal confirms the presence of `new Date()` inside `executeTransformation` without any parameter-driven alternative. |
| Pasa si | The assertion passes because the AST reveals that `executeTransformation` signature has been updated to accept an optional `date` (or clock provider) and the implementation uses that value instead of the global `new Date()`. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_23.test.tsx::test_transformation_service_has_no_hardcoded_date` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot distinguish between local object usage and global time reliance if aliased, but `new Date()` is a reliable signature of this dependency.

<a id="hallazgo-24"></a>
## Hallazgo 24 — Uncontrollable heartbeat timer

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación probe-024

| Campo | Detalle |
|---|---|
| Condición | Direct usage of global setInterval within the request stream handler. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a direct 'setInterval' call inside the ReadableStream 'start' method prevents time injection. Static analysis identifies if the logic relies on the global timer rather than an injected clock/timer dependency. |
| Escenarios | Scanning the AST of the GET handler for un-injected calls to global setInterval. |
| Falla si | The test fails when an AST traversal finds a call to 'setInterval' inside the 'start' callback of the 'ReadableStream', indicating hard-coded time management. |
| Pasa si | The test passes when the 'setInterval' call is absent, signifying the code has been refactored to use a provided scheduler or timer factory interface instead of the global timer. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_24.test.tsx::test_no_hardcoded_set_interval` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This static check confirms the absence of the pattern, but doesn't validate the API surface of the replacement.
- Requires parser support for TypeScript syntax.

<a id="hallazgo-25"></a>
## Hallazgo 25 — Uninjectable HTTP client

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance.

**Impacto:** Testing network failure scenarios requires complex transport-level mocking rather than simple client substitution.

**Recomendación original:** Allow the injection of an httpx.Client instance or a factory for the client in the constructor.

### Verificación probe-025

| Campo | Detalle |
|---|---|
| Condición | GeminiHttpClient instantiates its own httpx.Client inside __init__ instead of accepting an injected client instance. |
| Estrategia | `static_ast` |
| Comprueba que | Verification that the class lacks a mechanism to inject an already-instantiated httpx.Client, forcing internal coupling to the client lifecycle. |
| Escenarios | Constructor signature check for client dependency injection. |
| Falla si | The assertion fails because 'httpx.Client' instantiation is found inside 'GeminiHttpClient.__init__' and there is no parameter provided to override the client instance. |
| Pasa si | The assertion passes if the constructor is refactored to accept an optional 'client: httpx.Client' parameter that supersedes local instantiation. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_25.py::test_gemini_client_is_injectable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check is static and does not confirm the behavior of the injected client, only the presence of the injection seam.

<a id="hallazgo-26"></a>
## Hallazgo 26 — Hard-coded filesystem and environment dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación probe-026

| Campo | Detalle |
|---|---|
| Condición | The TransformersEngine hardcodes os.environ mutations and reads directly from the filesystem via pathlib.Path. |
| Estrategia | `static_ast` |
| Comprueba que | The load method must rely on an abstraction (e.g., a FileSystem provider) rather than direct os.environ writes or direct pathlib.Path instantiation, allowing for dependency injection of the configuration and data access. |
| Escenarios | Analyze the load method AST for 'os.environ' assignments; Analyze the load method AST for 'Path' constructor calls |
| Falla si | The assertion fails because os.environ assignments and Path instantiations are detected within the load method, indicating a hard-coded dependency on the local environment. |
| Pasa si | The assertion passes because the load method no longer directly accesses the global environment or the filesystem, instead delegating these concerns to injected interface-compatible helpers. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_26.py::test_transformers_engine_decoupled_from_system` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot verify the content or behavior of an injected interface, only the absence of the hard-coded anti-patterns.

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
| Condición | The _post_with_retry function performs blocking execution via time.sleep without a configurable delay mechanism. |
| Estrategia | `static_ast` |
| Comprueba que | Checks for the presence of time.sleep calls within the retry logic to ensure no hard-coded delays exist. |
| Escenarios | Scanning the AST of client.py to locate function calls to time.sleep |
| Falla si | The test fails because an AST node representing a call to time.sleep is found within the _post_with_retry function body. |
| Pasa si | The test passes because all time.sleep calls are replaced by a dependency-injected sleeper or clock object which does not exist as a direct time.sleep call. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_27.py::test_retry_logic_avoids_direct_time_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- This check confirms the absence of the problematic direct call, but does not enforce the type or signature of the replacement DI mechanism.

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
| Condición | The component contains hard-coded 'fetch' calls within its module scope, preventing dependency substitution. |
| Estrategia | `static_ast` |
| Comprueba que | Detects the presence of direct 'fetch' function calls within the component body, which indicates that network logic is tightly coupled and not injected via a service interface. |
| Escenarios | Scanning the component source code for 'fetch' invocations inside asynchronous functions like 'fetchPeriods' or 'handleCreate'. |
| Falla si | The check fails because the component explicitly invokes global 'fetch', confirming the absence of an injectable repository or transport layer. |
| Pasa si | The check passes when 'fetch' is replaced by an injected dependency (e.g., a prop or context-provided service) or when the component is refactored to delegate data fetching to a separate service file not directly called as an internal function. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_28.test.tsx::test_no_direct_network_fetch_in_component` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only confirms the presence of the 'fetch' call; it does not verify the architectural quality of the replacement service if one is introduced.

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
| Condición | The _post_with_retry function calls time.sleep directly instead of utilizing a clock interface. |
| Estrategia | `static_ast` |
| Comprueba que | The code under test must not contain calls to the global time.sleep function to allow for controllable retries without actual wall-clock waits. |
| Escenarios | Scanning the AST of _post_with_retry for time.sleep nodes. |
| Falla si | The check fails because an import or reference to time.sleep is detected, implying the retry logic is locked to real-time blocking. |
| Pasa si | The check passes when the code calls an injected sleeper interface (e.g., self.sleeper.sleep()), allowing test control. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_29.py::test_no_direct_time_sleep_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks for static presence of time.sleep; does not verify the quality of the injected interface.

### Verificación probe-030

| Campo | Detalle |
|---|---|
| Condición | The _post_with_retry function requires an explicit httpx.Client argument, preventing usage of alternate HTTP drivers/mocking backends. |
| Estrategia | `static_ast` |
| Comprueba que | The function signature should be abstracted to accept an interface that can be replaced, rather than requiring the concrete httpx.Client type. |
| Escenarios | Inspecting type hints and usage within _post_with_retry. |
| Falla si | The check fails because the function signature explicitly specifies httpx.Client, preventing the substitution of non-httpx or instrumented clients. |
| Pasa si | The check passes when the signature uses a protocol or abstract base class representing the HTTP behavior, enabling dependency substitution. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_30.py::test_http_client_interface_abstraction` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis of type hints assumes strict typing compliance.

<a id="hallazgo-30"></a>
## Hallazgo 30 — Hard-coded environment and filesystem dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación probe-031

| Campo | Detalle |
|---|---|
| Condición | TransformersEngine.load() method assigns values to os.environ directly |
| Estrategia | `static_ast` |
| Comprueba que | The method should rely on injected configuration rather than direct mutation of the global process environment, which creates non-deterministic side effects. |
| Escenarios | Parse the AST of TransformersEngine.load to ensure no `os.environ[...] = ...` assignments occur. |
| Falla si | The check fails because an Abstract Syntax Tree search identifies direct assignments to `os.environ` inside the load() method. |
| Pasa si | The check passes because the load() method either uses variables from `self._settings` or assumes the environment is configured externally, removing hard-coded assignments. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_31.py::test_no_direct_os_environ_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Static analysis cannot detect if os.environ is mutated via an alias or imported module.

### Verificación probe-032

| Campo | Detalle |
|---|---|
| Condición | TransformersEngine uses pathlib.Path to read files directly in load() |
| Estrategia | `static_ast` |
| Comprueba que | The engine should depend on a gateway or provider interface for filesystem access, allowing tests to inject in-memory or mocked filesystem state. |
| Escenarios | Analyze the load() method for usages of the Path class or .read_text() calls that do not stem from an injected dependency. |
| Falla si | The check fails because `pathlib.Path` is directly instantiated within `load()`, tying the execution to the actual local disk. |
| Pasa si | The check passes because `load()` receives path or content access via an injected interface, avoiding direct local filesystem path handling. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_32.py::test_no_direct_filesystem_path_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify the quality of the abstraction, only that direct usage of Path is removed.

<a id="hallazgo-31"></a>
## Hallazgo 31 — Direct use of uncontrolled time and timer dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite.

**Impacto:** Tests for the realtime stream are forced to rely on real-time execution, making them slow, flaky, and unable to verify specific heartbeat logic or timestamp behavior deterministically.

**Recomendación original:** Introduce a timer/clock abstraction (e.g., a Clock interface) that can be injected into the route handler or the hub, allowing tests to provide a virtual clock or a mock timer.

### Verificación probe-033

| Campo | Detalle |
|---|---|
| Condición | Direct calls to setInterval and Date.now() within the ReadableStream start() scope. |
| Estrategia | `static_ast` |
| Comprueba que | The code uses global environment state (setInterval, Date.now) instead of an injected clock abstraction, making it untestable without side-effect-heavy global mocking. |
| Escenarios | Analyze the source file for direct references to the identified global identifiers. |
| Falla si | The test fails when the AST nodes for 'setInterval' and 'Date.now' are found within the 'start' method definition. |
| Pasa si | The test passes when these globals are replaced by a provider/interface injected into the route logic, rendering the direct global references absent. |
| Prueba | `tests/test_da735c1f_0928_5eff_9b0b_94c7876cc593_33.test.tsx::test_realtime_route_avoids_global_time_dependencies` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check enforces an architectural pattern (inversion of control) and will flag any direct use even if wrapped internally. It requires the developer to use a clock interface.

<a id="hallazgo-32"></a>
## Hallazgo 32 — Direct dependency on system clock via new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object.

**Impacto:** Tests cannot reliably assert the behavior of the component for specific date ranges because the initial state is coupled to the execution time of the test.

**Recomendación original:** Refactor the component to accept a clock provider or pass the initial dates as props from a parent component that manages the time context.

### Verificación probe-034

| Campo | Detalle |
|---|---|
| Condición | Functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' instantiate 'new Date()' internally within the module scope, preventing controlled date initialization. |
| Estrategia | `static_ast` |
| Comprueba que | The component relies on non-deterministic module-level functions that derive state from the current system time instead of accepting injected time or props. |
| Escenarios | Analyzing the source file to detect direct 'new Date()' invocations inside functions used as React state initializers. |
| Falla si | The check fails because the functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' contain hard-coded 'new Date()' calls, making them unsuitable for testing with deterministic timestamps. |
| Pasa si | The check passes when these functions are either removed, replaced by props-based state, or refactored to accept a clock/time argument injected via context or props. |
| Prueba | `tests/test_e14e7f51_db12_555f_b142_32b2a4f5a24d_34.test.tsx::test_no_direct_date_instantiation_in_module_scope` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check assumes the standard naming convention used in the provided snippet.
- It does not verify the actual implementation logic of the replacement, only the absence of the anti-pattern.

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
- adc77723-ccde-5cbd-984e-30f8a0b2aaf7: planning failed (GoogleAPIError: 503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}); no verification planned for this finding.
- Test execution is disabled; results were not validated in this generation run.
- probe-027: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-031: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
