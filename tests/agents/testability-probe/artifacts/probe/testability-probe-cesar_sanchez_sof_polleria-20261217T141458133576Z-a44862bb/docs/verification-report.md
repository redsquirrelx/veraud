# Verification report — Cesar-Sanchez-sof/Polleria

| | |
|---|---|
| **Investigación** | `Cesar-Sanchez-sof/Polleria` |
| **Commit fuente** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-17T14:14:58+00:00 |
| **Suite** | `probe-cesar-sanchez-sof-polleria-a44862bb` — generador `testability-probe-0.1` |
| **Hallazgos recibidos** | 32 |
| **Verificaciones generadas** | 0 |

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

## Sin verificaciones generadas

No se recibieron hallazgos verificables en la entrada (lista vacía o sin condiciones comprobables con la evidencia disponible). Esto NO demuestra que el proyecto esté libre de defectos; únicamente que no había hallazgos que verificar.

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-6"></a>
## Hallazgo 6 — Prohibited Import of @/lib/prisma in Route Layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The documentation explicitly prohibits importing '@/lib/prisma' in the Route layer. The source code in 'app/api/journal-entries/accounts/route.ts' contains 'import { prisma } from "@/lib/prisma";', which is a direct violation.

**Impacto:** Direct coupling between the API Route layer and the persistence layer (Prisma), bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to use an intermediate service or repository layer to access data, removing the direct dependency on '@/lib/prisma'.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-9"></a>
## Hallazgo 9 — Unauthorized import of @/lib/prisma in Route layer

**Severidad `high`** — tipo `violation` — criterio `architectural-boundaries`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' in app/api/daily-book/route.ts, which is explicitly prohibited by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the prisma client.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-14"></a>
## Hallazgo 14 — Hard-coded Database Dependency

**Severidad `high`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The 'GET' function performs database queries using the imported 'prisma' object. Since this object is a singleton/module-level instance, it cannot be swapped for a test-specific database or mock during unit testing.

**Impacto:** Tests require a live database connection, making them slow, stateful, and difficult to isolate.

**Recomendación original:** Inject the database client into the route handler or use a repository pattern to abstract the data access layer.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-19"></a>
## Hallazgo 19 — Uncontrollable Time Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically.

**Impacto:** Tests are coupled to the execution time, leading to brittle test suites that fail when run at different times of the month or year.

**Recomendación original:** Inject a clock provider or accept the current date as a prop.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-22"></a>
## Hallazgo 22 — Hard-coded threading primitives in ModelState

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-23"></a>
## Hallazgo 23 — Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-28"></a>
## Hallazgo 28 — Hard-coded Network Dependency

**Severidad `medium`** — tipo `design_observation` — criterio `test-controllability`

### Qué dice el hallazgo

> The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts).

**Impacto:** Requires complex network-level mocking (e.g., MSW) rather than simple unit-level dependency substitution.

**Recomendación original:** Extract the fetch logic into a service or repository and inject it as a dependency.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-29"></a>
## Hallazgo 29 — Direct dependency on httpx and time.sleep

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance.

**Impacto:** Tests must rely on network access or monkeypatching to verify retry logic, making tests slow and brittle.

**Recomendación original:** Inject an HTTP client interface and a clock/sleeper interface into the client classes.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

<a id="hallazgo-30"></a>
## Hallazgo 30 — Hard-coded environment and filesystem dependencies

**Severidad `medium`** — tipo `design_observation` — criterio `test-isolation`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación generada

**Nada** — no se pudo planificar una verificación ejecutable para este hallazgo con la evidencia disponible (ver limitaciones).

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
- 048c42df-1e95-5fe2-a765-5448b9ff03e8: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h48m4.277023465s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64084s'}]}}); no verification planned for this finding.
- 05d00f01-702a-5471-810f-bfec0a5684e0: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m58.987301245s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64078s'}]}}); no verification planned for this finding.
- 0e9cdece-c5df-5909-a428-9967c3649cbf: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m54.255932024s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64074s'}]}}); no verification planned for this finding.
- 30ec4048-ca91-5480-b743-19f3b0e1be59: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m48.599826075s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64068s'}]}}); no verification planned for this finding.
- 36ef754a-bcfc-566b-ad5c-396ab709fd2e: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m42.447613798s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64062s'}]}}); no verification planned for this finding.
- 68410e01-ab41-5454-a4b6-b8c51fd8067f: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m37.717691733s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64057s'}]}}); no verification planned for this finding.
- 79153b3d-2b27-5d64-8cbc-3a2b16136b04: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m31.364277275s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64051s'}]}}); no verification planned for this finding.
- 95f29391-1da6-5d71-a3e1-aaa2bc43bf00: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m25.890887308s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64045s'}]}}); no verification planned for this finding.
- aa0c0fd3-cf6f-558c-8489-206f250f1b5e: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m21.091900288s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64041s'}]}}); no verification planned for this finding.
- d2329243-7ead-5b6c-a710-f7afdc9a54a7: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m14.786342382s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64034s'}]}}); no verification planned for this finding.
- da382520-8739-5a54-95d5-2ace59ade95c: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m9.390228573s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64029s'}]}}); no verification planned for this finding.
- 0b28531c-db24-5a38-bd04-0c9c8f2ad2bf: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h47m4.539454236s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64024s'}]}}); no verification planned for this finding.
- 1139f919-9efe-59e3-b65b-e5dc975ac79f: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m58.217038301s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64018s'}]}}); no verification planned for this finding.
- 19cb3766-4fa2-5d01-a4d6-5807e52e0412: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m53.456048562s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64013s'}]}}); no verification planned for this finding.
- 244fd479-3b73-5f07-861e-d4640c59b771: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m47.123193981s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64007s'}]}}); no verification planned for this finding.
- 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m42.373928922s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '64002s'}]}}); no verification planned for this finding.
- 5e52c6b6-7372-53af-9d60-faec9406833b: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m35.840280318s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63995s'}]}}); no verification planned for this finding.
- 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m31.245302468s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63991s'}]}}); no verification planned for this finding.
- 7dc9e7c2-cd7b-53aa-92ab-37ef8b83296b: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m24.851139741s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63984s'}]}}); no verification planned for this finding.
- adc77723-ccde-5cbd-984e-30f8a0b2aaf7: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m19.428185024s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63979s'}]}}); no verification planned for this finding.
- b645d244-846f-5525-978c-74420ad55905: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m14.675767919s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63974s'}]}}); no verification planned for this finding.
- bb8e0cc9-6982-5416-8247-2513d915b8af: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h46m8.395764354s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63968s'}]}}); no verification planned for this finding.
- cea55745-41c9-5f06-8eff-3338bf4eced1: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m58.100295747s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63958s'}]}}); no verification planned for this finding.
- def21daa-2f49-5a8b-baf1-942bb6639f67: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m51.587956055s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63951s'}]}}); no verification planned for this finding.
- e8a17931-ab81-5fda-9165-af9176f5f40b: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m46.254966992s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63946s'}]}}); no verification planned for this finding.
- eab17b12-52d6-592e-b4e5-728cd8f89759: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m40.71915784s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63940s'}]}}); no verification planned for this finding.
- f09adba5-be68-55a3-a575-4d711e2d5092: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m35.947968558s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63935s'}]}}); no verification planned for this finding.
- 2dfbfa8c-bbc8-5409-8531-2d196fa01b69: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m29.643842614s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63929s'}]}}); no verification planned for this finding.
- b06c9b34-f049-5d85-bbcc-9bb056a93fe0: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m24.920535455s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63924s'}]}}); no verification planned for this finding.
- da735c1f-0928-5eff-9b0b-94c7876cc593: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m18.557663449s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63918s'}]}}); no verification planned for this finding.
- e14e7f51-db12-555f-b142-32b2a4f5a24d: planning failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m13.850502286s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.1-flash-lite'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63913s'}]}}); no verification planned for this finding.
- bdf7c55c-947c-5536-9d43-e047e32a3184: investigation failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m8.173941331s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63908s'}]}}); generation relies on preloaded evidence.
- probe-001: generation failed (GoogleRateLimitError: Error calling model 'gemini-3.1-flash-lite' (RESOURCE_EXHAUSTED): 429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.1-flash-lite, description: Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 17h45m1.970551751s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per day limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.1-flash-lite', 'location': 'global'}, 'quotaValue': '500'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '63901s'}]}}).
- Not shipped (not discriminating the condition or never generated): probe-001
