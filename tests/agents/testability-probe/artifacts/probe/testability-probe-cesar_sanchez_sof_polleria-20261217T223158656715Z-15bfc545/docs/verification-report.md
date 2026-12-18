# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-17T22:31:58+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-15bfc545` — generador `testability-probe-0.1` |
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
| Condición | The file app/api/journal-entries/route.ts imports the Prisma client directly from '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundary enforcement: API routes must not depend on the persistence layer (Prisma) directly. |
| Escenarios | Check imports in app/api/journal-entries/route.ts |
| Falla si | The test fails because the AST contains an import statement sourcing from '@/lib/prisma'. |
| Pasa si | The test passes because no import statement in the file matches the prohibited path pattern. |
| Prueba | `tests/test_048c42df_1e95_5fe2_a765_5448b9ff03e8_1.test.tsx::test_no_prisma_import_in_journal_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks the specific file identified in the finding; does not recursively check other files.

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
| Condición | The file app/api/cash-flow-statement/route.ts contains an import statement that directly references the @/lib/prisma module. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural constraints require the Route layer to interact with database logic via services or repositories, not direct database client imports. |
| Escenarios | Check route file import declarations for @/lib/prisma |
| Falla si | The test fails because the file contains an 'import { prisma } from "@/lib/prisma"' statement, indicating a direct architectural violation. |
| Pasa si | The test passes because the import statement from "@/lib/prisma" is absent, signaling that the dependency has been removed or properly abstracted. |
| Prueba | `tests/test_05d00f01_702a_5471_810f_bfec0a5684e0_2.test.tsx::test_route_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the presence of the import string in the source file and does not verify the architectural quality of the replacement.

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
| Condición | The file 'app/api/accounts/route.ts' contains an import statement for '@/lib/prisma' |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundaries by ensuring the API layer does not directly couple to the database client. |
| Escenarios | Read the AST of route.ts and search for imports from '@/lib/prisma' |
| Falla si | The assertion fails because the AST contains a 'ImportDeclaration' node where the source value is '@/lib/prisma', indicating the forbidden direct dependency is present. |
| Pasa si | The assertion passes because the AST contains no 'ImportDeclaration' nodes pointing to '@/lib/prisma', indicating the route layer has successfully decoupled from the direct database client. |
| Prueba | `tests/test_0e9cdece_c5df_5909_a428_9967c3649cbf_3.test.tsx::test_no_direct_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies direct static imports. It would not detect dynamic imports or aliased module access if such patterns were used.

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
| Condición | The file 'app/api/journal-entries/[id]/route.ts' must not contain an import statement for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the Abstract Syntax Tree (AST) ensures that no direct dependency on the Prisma client exists within the specified API route, maintaining the defined architectural layer isolation. |
| Escenarios | Check imports in app/api/journal-entries/[id]/route.ts for matching @/lib/prisma |
| Falla si | The test fails because the parser finds an ImportDeclaration node that refers to '@/lib/prisma', confirming the prohibited dependency is present. |
| Pasa si | The test passes because no ImportDeclaration node matches the restricted module path, indicating compliance with the architectural layer boundaries. |
| Prueba | `tests/test_30ec4048_ca91_5480_b743_19f3b0e1be59_4.test.tsx::test_route_layer_prisma_import_restriction` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not detect dynamic imports (require or dynamic import()) if they were used to circumvent static analysis.
- Requires access to the source code filesystem.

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
| Comprueba que | Static source code analysis should identify forbidden import declarations to enforce architectural boundaries at build time. |
| Escenarios | Parse route.ts AST to verify no ImportDeclaration exists with a source value equal to '@/lib/prisma' |
| Falla si | The oracle fails (assertion error) when the AST contains an import statement path matching '@/lib/prisma', confirming the architectural violation persists. |
| Pasa si | The oracle passes (no assertion error) when the AST check confirms the import declaration has been removed or replaced with an allowed service-layer module import, confirming the violation is absent. |
| Prueba | `tests/test_36ef754a_bcfc_566b_ad5c_396ab709fd2e_5.test.tsx::test_no_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only enforces the presence of the import; it does not verify if the logic was correctly moved to a service layer.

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
| Condición | The file 'app/api/journal-entries/accounts/route.ts' contains an import statement from the prohibited path '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Enforces architectural boundaries by scanning the source file's AST for forbidden import declarations. |
| Escenarios | Read the file 'app/api/journal-entries/accounts/route.ts' and analyze imports. |
| Falla si | The test fails because it finds an 'ImportDeclaration' node in the AST where the source value matches '@/lib/prisma', confirming the dependency violation. |
| Pasa si | The test passes because it confirms that no import statement in the file refers to '@/lib/prisma', indicating the dependency has been removed. |
| Prueba | `tests/test_68410e01_ab41_5454_a4b6_b8c51fd8067f_6.test.tsx::test_route_layer_does_not_import_prisma` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not detect alias-based imports if the alias mapping changes; requires the specific string literal '@/lib/prisma'.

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
| Comprueba que | Enforces architectural boundary by verifying that the API layer does not directly depend on the persistence layer. |
| Escenarios | Check imports for 'from "@/lib/prisma"' |
| Falla si | The test fails because the AST contains an ImportDeclaration node where the source string is '@/lib/prisma', confirming the forbidden dependency exists. |
| Pasa si | The test passes because no ImportDeclaration matching the Prisma client path is found, indicating the API route has been decoupled from the database client. |
| Prueba | `tests/test_79153b3d_2b27_5d64_8cbc_3a2b16136b04_7.test.tsx::test_no_prisma_import_in_api_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only catches explicit static imports; does not catch dynamic imports or indirect access.
- Requires access to the file system at the repository root.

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
| Condición | The file app/api/executive-summary/route.ts contains an import declaration for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries are enforced by preventing direct database access imports in the API route layer. |
| Escenarios | Scanning the AST of the file for any import statement containing the '@/lib/prisma' module specifier. |
| Falla si | The oracle fails because the import statement exists in the file's AST, confirming the prohibited dependency. |
| Pasa si | The oracle passes because the import statement for '@/lib/prisma' is absent from the file, indicating successful refactoring to an abstraction layer. |
| Prueba | `tests/test_95f29391_1da6_5d71_a3e1_aaa2bc43bf00_8.test.tsx::test_route_does_not_import_prisma_2` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only detects the import statement itself; it does not verify if the refactoring was done correctly (e.g., using a service layer).
- It relies on the current module naming convention defined in the project.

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
| Condición | The file app/api/daily-book/route.ts contains an import statement for '@/lib/prisma'. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural boundaries are maintained by ensuring that route handlers do not directly reference the database client. |
| Escenarios | Parse route.ts AST to detect import declarations matching the prohibited path. |
| Falla si | The assertion fails because the abstract syntax tree reveals an ImportDeclaration node with source '@/lib/prisma', confirming direct database coupling. |
| Pasa si | The assertion passes because the static analysis finds no import statements referencing the database client in the specified route file. |
| Prueba | `tests/test_aa0c0fd3_cf6f_558c_8489_206f250f1b5e_9.test.tsx::test_no_prisma_import_in_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check only identifies the specific import path mentioned; it does not prevent indirect prisma usage or other prohibited database imports.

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
| Condición | The file app/api/orders/route.ts imports the prisma client directly from @/lib/prisma, bypassing service layers. |
| Estrategia | `static_ast` |
| Comprueba que | Architectural integrity is maintained by ensuring that domain-layer dependencies (like prisma) are not imported by the route/web-entry layer. |
| Escenarios | Check imports in app/api/orders/route.ts using AST analysis |
| Falla si | The assertion fails because an ImportDeclaration with source '@/lib/prisma' is present in the source file's AST. |
| Pasa si | The assertion passes because the AST reveals no ImportDeclaration importing from '@/lib/prisma'. |
| Prueba | `tests/test_d2329243_7ead_5b6c_a710_f7afdc9a54a7_10.test.tsx::test_api_route_avoids_direct_prisma_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks direct file imports; will not detect if prisma is re-exported via other allowed modules.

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
| Comprueba que | Architectural boundaries prevent the API route layer from having direct dependencies on the persistence layer (@/lib/prisma). |
| Escenarios | Analysis of import declarations in route.ts to detect '@/lib/prisma' |
| Falla si | The static analysis finds an 'import { prisma } from "@/lib/prisma"' statement in the AST of the route handler, confirming a direct dependency. |
| Pasa si | The import statement is removed and the route layer interacts only with service or domain layer abstractions, causing the assertion to pass. |
| Prueba | `tests/test_da382520_8739_5a54_95d5_2ace59ade95c_11.test.tsx::test_route_does_not_import_prisma_3` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Requires access to the source code file, will not catch indirect usage if the code is refactored to use dynamic imports or proxy modules.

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
| Condición | The `todayIsoUtc` function is a standalone helper that calls `new Date()` internally without accepting a date or clock provider argument. |
| Estrategia | `static_ast` |
| Comprueba que | Enforce that internal date generation logic is dependency-injected or parameterized rather than using hard-coded side-effectful global state. |
| Escenarios | Analyze source code for `new Date()` invocation inside `todayIsoUtc` |
| Falla si | The assertion fails because the AST contains a `new Date()` call inside the `todayIsoUtc` function body, indicating the function is implicitly dependent on the system clock. |
| Pasa si | The assertion passes because the `todayIsoUtc` function signature has been modified to accept a `date` parameter (e.g., `(date: Date = new Date())`), removing the direct, uncontrollable instantiation. |
| Prueba | `tests/test_0b28531c_db24_5a38_bd04_0c9c8f2ad2bf_12.test.tsx::test_today_iso_utc_is_controllable` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis checks for the presence of the side-effect, but cannot verify the quality of the DI mechanism implemented.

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
| Condición | The component uses globally scoped 'new Date()' constructors inside its top-level scope to determine initial state. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis reveals direct instantiation of the Date object which forces dependency on the system wall-clock during module initialization. |
| Escenarios | Analyze top-level functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' for 'new Date()' calls. |
| Falla si | The static analysis finds 'new Date()' calls within the component file scope, indicating the component is implicitly coupled to the system time at the moment of file load, preventing deterministic component initialization. |
| Pasa si | The component either accepts dates as props or uses a provider/context for time, and the static analysis no longer finds direct 'new Date()' calls in the top-level scope. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_13.test.tsx::test_no_implicit_system_time_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects the instantiation, not the usage if passed through a complex wrapper.

### Verificación probe-014

| Campo | Detalle |
|---|---|
| Condición | The component uses hard-coded 'setTimeout' to trigger the data loading effect. |
| Estrategia | `static_ast` |
| Comprueba que | The component relies on the browser/Node global timer scheduler, which cannot be fast-forwarded in standard testing environments without mocking global state. |
| Escenarios | Check the 'useEffect' block for 'setTimeout' usage. |
| Falla si | The component calls the global 'setTimeout' function inside 'useEffect', which makes the timing of 'load()' uncontrollable by the caller. |
| Pasa si | The component uses a configurable timer or a mockable schedule implementation, avoiding the direct use of the global 'setTimeout' function. |
| Prueba | `tests/test_1139f919_9efe_59e3_b65b_e5dc975ac79f_14.test.tsx::test_no_hardcoded_set_timeout` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not verify if the injection is actually testable, only that the hard dependency on global 'setTimeout' is gone.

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
| Condición | The file imports the singleton 'prisma' instance directly from a library path, creating an implicit global dependency. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should not import the production singleton client directly, which prevents dependency injection or mocking of the database layer. |
| Escenarios | Check if 'import { prisma } from "@/lib/prisma"' exists in the AST. |
| Falla si | The test fails because the AST contains a direct static import of the 'prisma' singleton, confirming the hard-coded dependency. |
| Pasa si | The test passes because the direct import of the 'prisma' singleton has been removed, implying that the client is now either passed as an argument or resolved via an abstracted repository layer. |
| Prueba | `tests/test_19cb3766_4fa2_5d01_a4d6_5807e52e0412_15.test.tsx::test_no_direct_prisma_singleton_import` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check identifies the violation via import presence; it does not guarantee that the replacement is perfectly decoupled, only that the direct singleton import is gone.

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
| Condición | Component directly performs network operations via global fetch instead of consuming an injected service interface. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of direct global 'fetch' calls within component event handlers prevents service substitution for testing. |
| Escenarios | Scan the component for the presence of the native 'fetch' API in 'handleSaveProduct' or 'loadData' functions. |
| Falla si | The check fails because the component imports or uses the global 'fetch' inside a 'useEffect' or event handler instead of receiving an injected client. |
| Pasa si | The check passes when the component accepts a 'productService' prop or context, and 'fetch' is absent from the component's internal logic, indicating a seam for dependency injection. |
| Prueba | `tests/test_244fd479_3b73_5f07_861e_d4640c59b771_16.test.tsx::test_product_component_uses_injected_service` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot guarantee that a substituted service adheres to the required contract, only that the dependency injection pattern is present.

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
| Condición | The `start` method in the `ReadableStream` within `GET` directly invokes the global `new Date()` and `Date.now()` without delegating to an injectable clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | Ensures the stream generation logic uses a dependency for time rather than the global ambient clock, enabling deterministic testing. |
| Escenarios | Search the AST for 'new Date()' or 'Date.now()' usage inside the ReadableStream start function. |
| Falla si | The check fails because the implementation references global `Date` or `Date.now()` directly within the SSE setup logic, precluding injection. |
| Pasa si | The check passes because all time-related values are provided through an interface or function argument (e.g., `clock.now()`), removing the hard dependency on the global object. |
| Prueba | `tests/test_4d2ee017_72a5_57b8_b46c_8127cf3c5f3f_17.test.tsx::test_no_ambient_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may trigger on similar names if the implementation is highly obfuscated, though it is reliable for direct constructor/method calls to global objects.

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
| Condición | The GET handler in app/api/accounting-periods/route.ts invokes 'new Date().getFullYear()' directly instead of using an injectable clock provider. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis of the route handler's AST confirms that the logic depends on the global Date constructor to derive business logic defaults, preventing time-travel testing. |
| Escenarios | Inspect the GET function source code for the presence of the 'new Date()' constructor call within the year assignment. |
| Falla si | The test fails because the AST contains a direct invocation of 'new Date().getFullYear()', confirming the code is tightly coupled to the ambient system clock. |
| Pasa si | The test passes because the code has been refactored to retrieve the year from an injectable service or a context-aware parameter, removing the direct dependency on the system clock. |
| Prueba | `tests/test_5e52c6b6_7372_53af_9d60_faec9406833b_18.test.tsx::test_no_direct_system_date_usage` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detects usage via pattern matching on the source file; does not account for runtime monkey-patching of the global Date object.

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
| Condición | The component 'ScheduleDialogs.tsx' defines a module-level 'send' function that is used for network requests instead of an injectable dependency. |
| Estrategia | `static_ast` |
| Comprueba que | The existence of an 'async function send(...)' defined at the top level of the module without being passed as a parameter or configuration to the exported components indicates a lack of dependency injection. |
| Escenarios | Check for the presence of the 'send' function definition at the file scope. |
| Falla si | The assertion fails because the 'send' function is found defined at the module level within the file, forcing components to use the hard-coded implementation that performs raw global 'fetch' calls. |
| Pasa si | The assertion passes because the 'send' function is either removed (replaced by an interface or prop) or moved out of the module scope to a configurable provider, ensuring the component's internal logic is decoupled from the network transport. |
| Prueba | `tests/test_5fcf45ff_cd4b_54e8_be35_c4a44f732fb5_19.test.tsx::test_no_module_level_send_dependency` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- This check verifies structural adherence to DI principles but cannot verify the dynamic behavior of the network request itself.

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
| Condición | The component initializes state using 'new Date()' without abstraction or prop-based injection. |
| Estrategia | `static_ast` |
| Comprueba que | Static analysis checks if the constructor 'new Date()' is invoked within the component body, indicating direct coupling to the system clock. |
| Escenarios | Component defines local state for 'month' and 'year' using 'new Date().getMonth()' and 'new Date().getFullYear()' directly in the function body. |
| Falla si | The test fails because it finds direct instantiation of 'new Date()' in the component, confirming that the time is hardcoded and cannot be injected. |
| Pasa si | The test passes if the component is refactored to receive time-related values via props or an injected context, removing the 'new Date()' call from the component scope. |
| Prueba | `tests/test_7dc9e7c2_cd7b_53aa_92ab_37ef8b83296b_20.test.tsx::test_accounting_page_avoids_direct_date_instantiation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only detects the presence of the pattern, not its semantic usage.
- Will report false positive if 'new Date()' is required for purposes other than state initialization.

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
| Condición | The script uses global os.environ and sys.argv directly instead of accepting them as configurable injection points. |
| Estrategia | `static_ast` |
| Comprueba que | A testable module should encapsulate side-effecting operations (environment/IO) within parameters or methods to allow test-time substitution. |
| Escenarios | Check if main() signature is generic or takes environment/fs handles. |
| Falla si | The check fails because the code imports os/sys and performs top-level configuration reads (READONLY_DSN_VAR) and direct Path() writes inside main() without argument injection, making it impossible to override without monkeypatching the entire process. |
| Pasa si | The check passes when main() is refactored to accept dependencies (e.g., dsn_provider, output_path) as arguments, decoupling it from the host environment's specific OS state. |
| Prueba | `tests/test_adc77723_ccde_5cbd_984e_30f8a0b2aaf7_21.py::test_extract_erp_modules_dependency_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis assumes typical procedural structure; refactoring to a class or injected function signature will be required for the assertion to pass.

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
| Condición | The function 'getPresetRange' is strictly bound to 'new Date()' without parameter-based overrides. |
| Estrategia | `static_ast` |
| Comprueba que | Detects if 'getPresetRange' signature lacks an optional 'now' (Date) parameter, enforcing the ability to inject custom test dates. |
| Escenarios | Check function signature at rest. |
| Falla si | The function signature has no parameter for a custom date/timestamp, forcing the code to use the system clock internally. |
| Pasa si | The function signature has been updated to accept an optional 'now' parameter (e.g., Date object), allowing testers to provide arbitrary reference dates. |
| Prueba | `tests/test_b645d244_846f_5525_978c_74420ad55905_22.test.tsx::test_get_preset_range_signature_has_date_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Only checks the function signature; does not verify if the parameter is actually used in logic, though the presence of the parameter is a necessary prerequisite.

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
| Condición | ModelState hard-codes threading.Lock and does not accept external synchronization or thread factories. |
| Estrategia | `static_ast` |
| Comprueba que | ModelState.__init__ must accept optional concurrency primitives (like a Lock-like object) to allow dependency injection during testing. |
| Escenarios | Verify signature of ModelState.__init__ |
| Falla si | The constructor of ModelState lacks keyword-only arguments for its internal dependencies (e.g., generation_lock), forcing the creation of a real threading.Lock. |
| Pasa si | The constructor signature is expanded to accept injection, allowing a mock object to be passed in place of threading.Lock during tests. |
| Prueba | `tests/test_bb8e0cc9_6982_5416_8247_2513d915b8af_23.py::test_model_state_has_injection_seams` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis checks presence of injection parameters, not the actual usage of injected primitives.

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
| Condición | The `executeTransformation` function contains an expression `new Date()` that prevents time injection |
| Estrategia | `static_ast` |
| Comprueba que | Functions handling time-sensitive operations should allow injection of a timestamp or provider. The presence of `new Date()` indicates a lack of control seams. |
| Escenarios | Check that `executeTransformation` does not accept a `date` argument while using `new Date()` internally |
| Falla si | The assertion fails because an AST traversal finds a `NewExpression` node referencing `Date` inside the body of `executeTransformation`, which is not parameterized. |
| Pasa si | The assertion passes because the code has been updated to accept an optional `date` parameter (e.g., `date?: Date`) or uses an injected `Clock` service instead of the global `Date` constructor. |
| Prueba | `tests/test_bdf7c55c_947c_5536_9d43_e047e32a3184_24.test.tsx::test_execute_transformation_no_hardcoded_date` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis cannot determine if an injected clock is used in runtime logic, only that the direct global dependency is removed.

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
| Condición | The `GET` handler in `app/api/realtime/route.ts` invokes `setInterval` directly within the `ReadableStream` constructor, bypassing any injectable timer service. |
| Estrategia | `static_ast` |
| Comprueba que | The presence of a direct call to the global `setInterval` function within the stream setup block indicates lack of testability, as it cannot be intercepted by test doubles or virtual clocks. |
| Escenarios | Static analysis of the route.ts file looking for global timer function identifiers. |
| Falla si | The check fails because it identifies an AST node representing a call to `setInterval`, confirming the logic is hard-coded and coupled to the global environment. |
| Pasa si | The check passes when the code is refactored to use an injected scheduler or interface (e.g., `this.timerService.setInterval`), meaning the global `setInterval` identifier is no longer used in this context. |
| Prueba | `tests/test_cea55745_41c9_5f06_8eff_3338bf4eced1_25.test.tsx::test_no_direct_set_interval_in_sse_route` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis does not guarantee the injected mechanism is robust, only that the direct call is absent.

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
| Condición | The GeminiHttpClient and GroqHttpClient classes instantiate httpx.Client within their own constructors, making the client instance non-substitutable. |
| Estrategia | `static_ast` |
| Comprueba que | The constructor should accept an optional httpx.Client instance (dependency injection) instead of instantiating it internally, or at least accept a factory for it, preventing hard-coded dependencies. |
| Escenarios | Verify that GeminiHttpClient or GroqHttpClient calls 'httpx.Client(...)' inside its __init__ method. |
| Falla si | The assertion fails because an AST traversal finds an 'httpx.Client' constructor call within the '__init__' method of the client class, confirming the hard dependency. |
| Pasa si | The assertion passes because the 'httpx.Client' instantiation is removed from the constructor and replaced by either an injected instance or a dependency provider, which is absent from the local '__init__' scope. |
| Prueba | `tests/test_def21daa_2f49_5a8b_baf1_942bb6639f67_26.py::test_client_constructor_dependency_injection` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Does not check if the injected client is correctly used, only that the instantiation seam is present.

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
| Condición | Direct assignment to os.environ within the load method |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coding 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' prevents testing in non-offline modes and forces process-wide state changes. |
| Escenarios | Code analysis of TransformersEngine.load |
| Falla si | The assertion fails because os.environ['HF_HUB_OFFLINE'] = '1' or similar assignments are detected in the AST of the load method. |
| Pasa si | The assertion passes because the assignments to os.environ are absent, indicating that configuration is managed externally or via constructor injection. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_27.py::test_engine_does_not_mutate_environment` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: tautological assertion: assert True`

### Qué no demuestra

- Only checks for static assignments, does not detect dynamic updates via os.environ.update() or similar.

### Verificación probe-028

| Campo | Detalle |
|---|---|
| Condición | Use of Path(self._settings.adapter_dir) and direct read_text() calls inside the class methods |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coding Path instantiation inside the engine binds the component to the concrete local filesystem, preventing the injection of a virtual filesystem for unit testing. |
| Escenarios | Code analysis of TransformersEngine.load |
| Falla si | The assertion fails because Path(...) is instantiated directly within the class methods, binding it to the disk. |
| Pasa si | The assertion passes because the code uses an injected abstraction (like an open() provider or protocol) rather than direct concrete Path pathing. |
| Prueba | `tests/test_e8a17931_ab81_5fda_9165_af9176f5f40b_28.py::test_engine_no_direct_filesystem_pathing` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Detection relies on the presence of the Path class; if os.path is used instead, this static check needs adjustment.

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
| Condición | The _post_with_retry function performs blocking operations using time.sleep directly. |
| Estrategia | `static_ast` |
| Comprueba que | Hard-coded delays prevent accelerated execution in test scenarios, indicating a lack of time-dependency injection. |
| Escenarios | Analyzing the function body of _post_with_retry for calls to time.sleep. |
| Falla si | The static analysis finds a 'time.sleep' call within the _post_with_retry function block, confirming the hard-coded dependency. |
| Pasa si | The static analysis detects no 'time.sleep' calls; the implementation likely uses an injected clock or scheduler, allowing the test suite to pass without blocking. |
| Prueba | `tests/test_eab17b12_52d6_592e_b4e5_728cd8f89759_29.py::test_retry_logic_no_hardcoded_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis confirms presence of the dependency but cannot verify the quality of the injected abstraction.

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
| Condición | The component directly invokes global 'fetch' inside 'fetchPeriods' rather than using an injected service. |
| Estrategia | `static_ast` |
| Comprueba que | A React component should rely on an abstraction (e.g., a service or context) for network operations. Direct 'fetch' calls make mocking dependent on global-scope monkey-patching or complex interceptors (MSW), violating test controllability. |
| Escenarios | Check AST for direct 'fetch' invocations within the 'AccountingPeriodsPage' function scope. |
| Falla si | The test fails because it finds a direct 'fetch' call, confirming the component lacks an abstraction layer for its dependencies. |
| Pasa si | The test passes once 'fetch' is replaced by an injected function or hook (e.g., 'useAccountingService'), which can be easily mocked in test environments without global side effects. |
| Prueba | `tests/test_f09adba5_be68_55a3_a575_4d711e2d5092_30.test.tsx::test_accounting_periods_page_no_direct_fetch` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis may trigger on similar names if not scoped strictly to the component logic.
- Does not enforce any specific architecture pattern (e.g., repository vs service), only that 'fetch' is not hard-coded.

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
| Condición | Direct call to time.sleep in the retry loop |
| Estrategia | `static_ast` |
| Comprueba que | The retry mechanism should delegate sleep behavior to an injectable clock/sleeper interface rather than using the blocking global time.sleep function, which prevents rapid-fire unit testing of retry logic. |
| Escenarios | Static analysis of _post_with_retry function body |
| Falla si | The check fails because the AST contains a call to 'time.sleep' within the 'for' loop of the '_post_with_retry' function, indicating the dependency is hard-coded. |
| Pasa si | The check passes because 'time.sleep' is no longer invoked directly; instead, a provided sleeper interface (or similar abstraction) is used, allowing for synchronous/virtual time testing. |
| Prueba | `tests/test_2dfbfa8c_bbc8_5409_8531_2d196fa01b69_31.py::test_post_with_retry_no_global_sleep` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `invalid_test`
- **Generación:** `invalid` (intentos: 1)
- **Detalle del mensaje:** `Trivial test rejected before execution: no assertion found in the test module`

### Qué no demuestra

- Static analysis only detects presence; it cannot verify if a substitute is actually provided, only that the hard dependency on the global function is removed.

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
| Condición | Direct assignment to os.environ within the load method |
| Estrategia | `static_ast` |
| Comprueba que | The load method must not mutate global process state (os.environ) to configure library behavior, as this prevents test isolation. |
| Escenarios | Analyze source code AST for 'os.environ' assignments inside the 'load' method. |
| Falla si | The check fails because it detects hard-coded 'os.environ' assignments, indicating the engine is modifying global process state and preventing concurrent/isolated testing. |
| Pasa si | The check passes when these assignments are removed in favor of passing configuration settings directly to the underlying libraries/constructors, ensuring no process-wide state is modified. |
| Prueba | `tests/test_b06c9b34_f049_5d85_bbcc_9bb056a93fe0_32.py::test_no_direct_os_environ_mutation` |

### Resultado observado en la validación inicial

- **Outcome (LLM + oráculo):** `execution_error`
- **Generación:** `environment_blocked` (intentos: 1)
- **Detalle del mensaje:** `Local execution is disabled (allow_local_unsafe_execution=False); the suite ships without in-loop validation.`

### Qué no demuestra

- Static analysis only detects presence of assignments, not whether they are successfully neutralized or wrapped.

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
- probe-027: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- probe-031: outcome=invalid_test; the verification does not discriminate the denounced condition (trivial test rejected before execution)
- Not shipped (not discriminating the condition or never generated): probe-033, probe-034, probe-035
