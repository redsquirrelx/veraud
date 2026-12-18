# Verification report — auditoría 1

| | |
|---|---|
| **Auditoría** | 1 |
| **Commit auditado** | `b516646312b44b24c42b608fa9d379922b34ee08` |
| **Generada** | 2026-12-16T01:12:54+00:00 |
| **Suite** | `audit-1-bcf59618` · generador `prototype-0.1` |
| **Hallazgos** | 32 (11 violaciónes, 21 observaciónes) |
| **Verificaciones generadas** | 32 |

> **Importante:** generar o ejecutar esta suite no revisa ni modifica los hallazgos originales. Cada uno conserva su `verification_status`. Una prueba solo demuestra su propiedad en el ámbito indicado.

## Resumen

| # | Hallazgo | Sev. | Tipo | Verificación | Estrategia | Estado original |
|---|---|---|---|---|---|---|
| 1 | [Prohibited Import of @/lib/prisma in Route layer](#hallazgo-1) `048c42df…` | high | Violación | verification-001 | Estática sobre AST | `unreviewed` |
| 2 | [Prohibited import of @/lib/prisma in Route layer](#hallazgo-2) `05d00f01…` | high | Violación | verification-002 | Estática sobre AST | `unreviewed` |
| 3 | [Prohibited direct dependency on Prisma in Route layer](#hallazgo-3) `0e9cdece…` | high | Violación | verification-003 | Estática sobre AST | `unreviewed` |
| 4 | [Violation of Route layer import restriction](#hallazgo-4) `30ec4048…` | high | Violación | verification-004 | Estática sobre AST | `unreviewed` |
| 5 | [Prohibited import of @/lib/prisma in Route layer](#hallazgo-5) `36ef754a…` | high | Violación | verification-005 | Estática sobre AST | `unreviewed` |
| 6 | [Prohibited Import of @/lib/prisma in Route Layer](#hallazgo-6) `68410e01…` | high | Violación | verification-006 | Estática sobre AST | `unreviewed` |
| 7 | [Route layer imports prohibited Prisma client](#hallazgo-7) `79153b3d…` | high | Violación | verification-007 | Estática sobre AST | `unreviewed` |
| 8 | [Prohibited import of @/lib/prisma in Route layer](#hallazgo-8) `95f29391…` | high | Violación | verification-008 | Estática sobre AST | `unreviewed` |
| 9 | [Unauthorized import of @/lib/prisma in Route layer](#hallazgo-9) `aa0c0fd3…` | high | Violación | verification-009 | Estática sobre AST | `unreviewed` |
| 10 | [Prohibited import of @/lib/prisma in Route layer](#hallazgo-10) `d2329243…` | high | Violación | verification-010 | Estática sobre AST | `unreviewed` |
| 11 | [Prohibited import of @/lib/prisma in Route layer](#hallazgo-11) `da382520…` | high | Violación | verification-011 | Estática sobre AST | `unreviewed` |
| 12 | [Uncontrollable Date Logic](#hallazgo-12) `0b28531c…` | medium | Observación de diseño | verification-012 | Estática sobre AST | `inconclusive` |
| 13 | [Uncontrollable ambient clock and timer](#hallazgo-13) `1139f919…` | medium | Observación de diseño | verification-013 | Estática sobre AST | `inconclusive` |
| 14 | [Hard-coded Database Dependency](#hallazgo-14) `19cb3766…` | high | Observación de diseño | verification-014 | Estática sobre AST | `inconclusive` |
| 15 | [Direct dependency on API-coupled logic](#hallazgo-15) `244fd479…` | medium | Observación de diseño | verification-015 | Estática sobre AST | `inconclusive` |
| 16 | [Uncontrollable ambient clock usage](#hallazgo-16) `4d2ee017…` | medium | Observación de diseño | verification-016 | Estática sobre AST | `inconclusive` |
| 17 | [Uncontrolled system clock dependency](#hallazgo-17) `5e52c6b6…` | medium | Observación de diseño | verification-017 | Estática sobre AST | `inconclusive` |
| 18 | [Uncontrolled global fetch dependency](#hallazgo-18) `5fcf45ff…` | medium | Observación de diseño | verification-018 | Estática sobre AST | `inconclusive` |
| 19 | [Uncontrollable Time Dependency](#hallazgo-19) `7dc9e7c2…` | medium | Observación de diseño | verification-019 | Estática sobre AST | `inconclusive` |
| 20 | [Hardcoded Environment and Filesystem Dependencies](#hallazgo-20) `adc77723…` | medium | Observación de diseño | verification-020 | Estática sobre AST | `inconclusive` |
| 21 | [Hard-coded dependency on system clock](#hallazgo-21) `b645d244…` | medium | Observación de diseño | verification-021 | Estática sobre AST | `inconclusive` |
| 22 | [Hard-coded threading primitives in ModelState](#hallazgo-22) `bb8e0cc9…` | medium | Observación de diseño | verification-022 | Estática sobre AST | `inconclusive` |
| 23 | [Uncontrollable time dependency via hardcoded new Date()](#hallazgo-23) `bdf7c55c…` | medium | Observación de diseño | verification-023 | Estática sobre AST | `inconclusive` |
| 24 | [Uncontrollable heartbeat timer](#hallazgo-24) `cea55745…` | medium | Observación de diseño | verification-024 | Estática sobre AST | `inconclusive` |
| 25 | [Uninjectable HTTP client](#hallazgo-25) `def21daa…` | medium | Observación de diseño | verification-025 | Estática sobre AST | `inconclusive` |
| 26 | [Hard-coded filesystem and environment dependencies](#hallazgo-26) `e8a17931…` | medium | Observación de diseño | verification-026 | Estática sobre AST | `inconclusive` |
| 27 | [Uncontrollable retry delay](#hallazgo-27) `eab17b12…` | medium | Observación de diseño | verification-027 | Estática sobre AST | `inconclusive` |
| 28 | [Hard-coded Network Dependency](#hallazgo-28) `f09adba5…` | medium | Observación de diseño | verification-028 | Estática sobre AST | `inconclusive` |
| 29 | [Direct dependency on httpx and time.sleep](#hallazgo-29) `2dfbfa8c…` | medium | Observación de diseño | verification-029 | Estática sobre AST | `inconclusive` |
| 30 | [Hard-coded environment and filesystem dependencies](#hallazgo-30) `b06c9b34…` | medium | Observación de diseño | verification-030 | Estática sobre AST | `inconclusive` |
| 31 | [Direct use of uncontrolled time and timer dependencies](#hallazgo-31) `da735c1f…` | medium | Observación de diseño | verification-031 | Estática sobre AST | `inconclusive` |
| 32 | [Direct dependency on system clock via new Date()](#hallazgo-32) `e14e7f51…` | medium | Observación de diseño | verification-032 | Estática sobre AST | `inconclusive` |

## Índice

1. [Prohibited Import of @/lib/prisma in Route layer](#hallazgo-1) — `048c42df…`
2. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-2) — `05d00f01…`
3. [Prohibited direct dependency on Prisma in Route layer](#hallazgo-3) — `0e9cdece…`
4. [Violation of Route layer import restriction](#hallazgo-4) — `30ec4048…`
5. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-5) — `36ef754a…`
6. [Prohibited Import of @/lib/prisma in Route Layer](#hallazgo-6) — `68410e01…`
7. [Route layer imports prohibited Prisma client](#hallazgo-7) — `79153b3d…`
8. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-8) — `95f29391…`
9. [Unauthorized import of @/lib/prisma in Route layer](#hallazgo-9) — `aa0c0fd3…`
10. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-10) — `d2329243…`
11. [Prohibited import of @/lib/prisma in Route layer](#hallazgo-11) — `da382520…`
12. [Uncontrollable Date Logic](#hallazgo-12) — `0b28531c…`
13. [Uncontrollable ambient clock and timer](#hallazgo-13) — `1139f919…`
14. [Hard-coded Database Dependency](#hallazgo-14) — `19cb3766…`
15. [Direct dependency on API-coupled logic](#hallazgo-15) — `244fd479…`
16. [Uncontrollable ambient clock usage](#hallazgo-16) — `4d2ee017…`
17. [Uncontrolled system clock dependency](#hallazgo-17) — `5e52c6b6…`
18. [Uncontrolled global fetch dependency](#hallazgo-18) — `5fcf45ff…`
19. [Uncontrollable Time Dependency](#hallazgo-19) — `7dc9e7c2…`
20. [Hardcoded Environment and Filesystem Dependencies](#hallazgo-20) — `adc77723…`
21. [Hard-coded dependency on system clock](#hallazgo-21) — `b645d244…`
22. [Hard-coded threading primitives in ModelState](#hallazgo-22) — `bb8e0cc9…`
23. [Uncontrollable time dependency via hardcoded new Date()](#hallazgo-23) — `bdf7c55c…`
24. [Uncontrollable heartbeat timer](#hallazgo-24) — `cea55745…`
25. [Uninjectable HTTP client](#hallazgo-25) — `def21daa…`
26. [Hard-coded filesystem and environment dependencies](#hallazgo-26) — `e8a17931…`
27. [Uncontrollable retry delay](#hallazgo-27) — `eab17b12…`
28. [Hard-coded Network Dependency](#hallazgo-28) — `f09adba5…`
29. [Direct dependency on httpx and time.sleep](#hallazgo-29) — `2dfbfa8c…`
30. [Hard-coded environment and filesystem dependencies](#hallazgo-30) — `b06c9b34…`
31. [Direct use of uncontrolled time and timer dependencies](#hallazgo-31) — `da735c1f…`
32. [Direct dependency on system clock via new Date()](#hallazgo-32) — `e14e7f51…`

<a id="hallazgo-1"></a>
## Hallazgo 1 · Prohibited Import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The file app/api/journal-entries/route.ts explicitly imports 'prisma' from '@/lib/prisma', which contradicts the documented architectural constraint.

**Impacto:** Direct coupling between the API route layer and the persistence layer, bypassing the intended architectural separation.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the Prisma client.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-001` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/journal-entries/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/journal-entries/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-2"></a>
## Hallazgo 2 · Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The project documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md) explicitly forbids importing @/lib/prisma in the Route layer. The source code of app/api/cash-flow-statement/route.ts contains 'import { prisma } from "@/lib/prisma";', which directly violates this rule.

**Impacto:** The direct dependency couples the API route layer to the persistence layer, bypassing the intended architectural separation.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer that abstracts the prisma client.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-002` |
| Estrategia | Estática sobre AST |
| Regla | `layer_import` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api` |
| Ámbito del escenario | All Python files under app/api; the layer is scanned, not only the cited file. |
| Falla si | A module under the layer scope 'app/api' imports 'lib.prisma' (api layer). |
| Pasa si | No module in scope imports 'lib.prisma' or any module beneath it. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- AST analysis does not detect dynamic imports (importlib) or conditional imports built at runtime.
- The documented exception for the composition root (bootstrap.py) is honoured within this scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-3"></a>
## Hallazgo 3 · Prohibited direct dependency on Prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The code in app/api/accounts/route.ts performs a direct import of 'prisma' from '@/lib/prisma' and executes database queries, which is explicitly forbidden by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer bypasses intended abstraction boundaries, complicating future architectural refactoring.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer, removing the direct dependency on @/lib/prisma.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-003` |
| Estrategia | Estática sobre AST |
| Regla | `layer_import` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api` |
| Ámbito del escenario | All Python files under app/api; the layer is scanned, not only the cited file. |
| Falla si | A module under the layer scope 'app/api' imports 'lib.prisma' (api layer). |
| Pasa si | No module in scope imports 'lib.prisma' or any module beneath it. |
| Prueba | `tests/test_prohibited_direct_dependency_on_prisma_in_route.test.tsx::test_prohibited_direct_dependency_on_prisma_in_route` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- AST analysis does not detect dynamic imports (importlib) or conditional imports built at runtime.
- The documented exception for the composition root (bootstrap.py) is honoured within this scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-4"></a>
## Hallazgo 4 · Violation of Route layer import restriction

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md) states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/journal-entries/[id]/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client bypasses intended architectural layers, complicating future refactoring or migration efforts.

**Recomendación original:** Refactor the API route to interact with a service or domain layer instead of directly accessing the Prisma client.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-004` |
| Estrategia | Estática sobre AST |
| Regla | `layer_import` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api` |
| Ámbito del escenario | All Python files under app/api; the layer is scanned, not only the cited file. |
| Falla si | A module under the layer scope 'app/api' imports 'lib.prisma' (api layer). |
| Pasa si | No module in scope imports 'lib.prisma' or any module beneath it. |
| Prueba | `tests/test_violation_of_route_layer_import_restriction.test.tsx::test_violation_of_route_layer_import_restriction` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- AST analysis does not detect dynamic imports (importlib) or conditional imports built at runtime.
- The documented exception for the composition root (bootstrap.py) is honoured within this scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-5"></a>
## Hallazgo 5 · Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting-periods/route.ts imports this module on line 2.

**Impacto:** Direct coupling between the Route layer and the persistence layer (Prisma) bypasses the intended service-oriented architecture, complicating future migrations or testing.

**Recomendación original:** Refactor the Route layer to interact with the database exclusively through the defined service layer (e.g., @/lib/services/accounting-period-closing.service) instead of importing @/lib/prisma directly.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-005` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/accounting-periods/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/accounting-periods/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-6"></a>
## Hallazgo 6 · Prohibited Import of @/lib/prisma in Route Layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation explicitly prohibits importing '@/lib/prisma' in the Route layer. The source code in 'app/api/journal-entries/accounts/route.ts' contains 'import { prisma } from "@/lib/prisma";', which is a direct violation.

**Impacto:** Direct coupling between the API Route layer and the persistence layer (Prisma), bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to use an intermediate service or repository layer to access data, removing the direct dependency on '@/lib/prisma'.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-006` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/journal-entries/accounts/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/journal-entries/accounts/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-7"></a>
## Hallazgo 7 · Route layer imports prohibited Prisma client

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' and uses it in the GET handler, which is explicitly forbidden by the project's architectural documentation.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing the intended abstraction or service layer.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly accessing the Prisma client.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-007` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/leaves/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/leaves/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_route_layer_imports_prohibited_prisma_client.test.tsx::test_route_layer_imports_prohibited_prisma_client` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-8"></a>
## Hallazgo 8 · Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation explicitly forbids this import in the Route layer, and the source code confirms its presence.

**Impacto:** Direct database access from the Route layer bypasses intended abstraction layers, increasing coupling between the API surface and the persistence layer.

**Recomendación original:** Refactor the API route to interact with the database through an intermediate service or repository layer that adheres to the architectural boundaries.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-008` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/executive-summary/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/executive-summary/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-9"></a>
## Hallazgo 9 · Unauthorized import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The code explicitly imports 'prisma' from '@/lib/prisma' in app/api/daily-book/route.ts, which is explicitly prohibited by the project's architectural specifications.

**Impacto:** Direct coupling between the API route layer and the database access layer, bypassing intended architectural boundaries.

**Recomendación original:** Refactor the API route to interact with a service or repository layer instead of directly importing the prisma client.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-009` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/daily-book/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/daily-book/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_unauthorized_import_of_lib_prisma_in_route_layer.test.tsx::test_unauthorized_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-10"></a>
## Hallazgo 10 · Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation states that the Route layer is prohibited from importing @/lib/prisma. The source code in app/api/orders/route.ts contains 'import { prisma } from "@/lib/prisma";'.

**Impacto:** Direct coupling between the API route layer and the database client, violating the defined architectural boundary.

**Recomendación original:** Refactor the API route to interact with the database through an abstraction layer or service, removing the direct dependency on @/lib/prisma.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-010` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api/orders/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/orders/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-11"></a>
## Hallazgo 11 · Prohibited import of @/lib/prisma in Route layer

**Severidad `high`** · Violación · Clasificación: `problem` · Estado original: `unreviewed`

### Qué dice el hallazgo

> The documentation explicitly states that the Route layer is prohibited from importing @/lib/prisma. The code in app/api/accounting/dashboard/route.ts performs this exact import.

**Impacto:** Direct coupling between the API route layer and the database access layer, violating the intended separation of concerns.

**Recomendación original:** Refactor the API route to interact with a service or domain layer that encapsulates database access, rather than importing the Prisma client directly.

**Issues de origen:** `violation_requires_explicit_criterion`

### Documentación aplicable

**`document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is prohibited from importing @/lib/prisma or executing queries.*

> │    • 🚫 PROHIBIDO: Importar @/lib/prisma o ejecutar queries  │

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:63`

**`document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13`** — prohibited · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.*

>   - **Restricción estricta**: No importar `@/lib/prisma` bajo ninguna circunstancia.

— `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md:94`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-011` |
| Estrategia | Estática sobre AST |
| Regla | `layer_import` |
| Comprueba que | The Route layer is prohibited from importing @/lib/prisma or executing queries. \| The Route layer is strictly restricted from importing @/lib/prisma under any circumstances. |
| Ámbito analizado | `app/api` |
| Ámbito del escenario | All Python files under app/api; the layer is scanned, not only the cited file. |
| Falla si | A module under the layer scope 'app/api' imports 'lib.prisma' (api layer). |
| Pasa si | No module in scope imports 'lib.prisma' or any module beneath it. |
| Prueba | `tests/test_prohibited_import_of_lib_prisma_in_route_layer.test.tsx::test_prohibited_import_of_lib_prisma_in_route_layer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- Documentary reference document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- AST analysis does not detect dynamic imports (importlib) or conditional imports built at runtime.
- The documented exception for the composition root (bootstrap.py) is honoured within this scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-12"></a>
## Hallazgo 12 · Uncontrollable Date Logic

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The 'todayIsoUtc' function is called when the 'hasta' query parameter is missing. Because it instantiates 'new Date()' internally, tests cannot simulate different 'today' dates to verify the balance sheet logic for past or future periods.

**Impacto:** Tests are coupled to the wall-clock time of the machine running the test suite.

**Recomendación original:** Refactor 'todayIsoUtc' to accept an optional 'date' parameter or inject a clock provider.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-012` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The 'todayIsoUtc' function is called when the 'hasta' query parameter is missing. Because it instantiates 'new Date()' internally, tests cannot simulate different 'today' dates to verify the balance sheet logic for past or future periods. |
| Ámbito analizado | `app/api/balance-sheet/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/balance-sheet/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_date_logic.test.tsx::test_uncontrollable_date_logic` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-13"></a>
## Hallazgo 13 · Uncontrollable ambient clock and timer

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component directly instantiates 'new Date()' in its state initializers and uses a hard-coded 'setTimeout' in 'useEffect'. There is no constructor or prop-based injection for a clock or a scheduler, preventing tests from controlling the 'from'/'to' date range or the timing of the 'load' execution.

**Impacto:** Tests cannot simulate different report periods or verify the loading state transitions without relying on the actual system clock and real-time execution.

**Recomendación original:** Refactor the component to accept a 'clock' provider or 'initialDate' props, and replace 'setTimeout' with a testable scheduling mechanism or a direct call if the delay is unnecessary.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-013` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component directly instantiates 'new Date()' in its state initializers and uses a hard-coded 'setTimeout' in 'useEffect'. There is no constructor or prop-based injection for a clock or a scheduler, preventing tests from controlling the 'from'/'to' date range or the timing of the 'load' execution. |
| Ámbito analizado | `app/accounting/reports/cash-flow/page.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/accounting/reports/cash-flow/page.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_ambient_clock_and_timer.test.tsx::test_uncontrollable_ambient_clock_and_timer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-14"></a>
## Hallazgo 14 · Hard-coded Database Dependency

**Severidad `high`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The 'GET' function performs database queries using the imported 'prisma' object. Since this object is a singleton/module-level instance, it cannot be swapped for a test-specific database or mock during unit testing.

**Impacto:** Tests require a live database connection, making them slow, stateful, and difficult to isolate.

**Recomendación original:** Inject the database client into the route handler or use a repository pattern to abstract the data access layer.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-014` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The 'GET' function performs database queries using the imported 'prisma' object. Since this object is a singleton/module-level instance, it cannot be swapped for a test-specific database or mock during unit testing. |
| Ámbito analizado | `app/api/balance-sheet/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/balance-sheet/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_database_dependency.test.tsx::test_hard_coded_database_dependency` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-15"></a>
## Hallazgo 15 · Direct dependency on API-coupled logic

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component performs product save operations (handleSaveProduct) without an injected service port. This couples the UI component to the concrete implementation of the product service, making it impossible to mock the network boundary at the component level.

**Impacto:** Tests cannot isolate the UI rendering from the backend service, requiring full integration tests or complex global mocking.

**Recomendación original:** Refactor the component to accept a product service instance via props or a context provider, allowing for the injection of a mock service during testing.

### Documentación aplicable

**`claim-107`** — unspecified · estado `applicable` · commit `b516646312b44b24c42b608fa9d379922b34ee08`

*lib/services/products.service.ts exposes methods for listing products by filter, getting product by ID with recipe and inputs, creating products with validation rules, updating products, setting product active state, and logical deletion.*

> 2. **Criterio 2: Servicio Unificado de Productos (`lib/services/products.service.ts`)**
>    - Expone métodos para:
>      - `listProducts(filter)`: Búsqueda por texto, categoría, estado (`active`), vendible (`sellable`) y carga opcional de recetas.
>      - `getProductById(id)`: Obtención de producto con detalle de receta e insumos.
>      - `createProduct(data)`: Validación de reglas (precio obligatorio si es vendible, nombre único, unidad de medida).
>      - `updateProduct(id, data)`: Edición de campos generales y recetas.
>      - `setProductActive(id, active)`: Activación o pausa en carta.
>      - `deleteProduct(id)`: Baja lógica sin pérdida de integridad referencial.

— `specs/049-migracion-arquitectura-dominio-compras-inventario/spec.md:38`

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-015` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | lib/services/products.service.ts exposes methods for listing products by filter, getting product by ID with recipe and inputs, creating products with validation rules, updating products, setting product active state, and logical deletion. |
| Ámbito analizado | `app/sales/kitchen/products/page.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/sales/kitchen/products/page.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_direct_dependency_on_api_coupled_logic.test.tsx::test_direct_dependency_on_api_coupled_logic` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- Documentary reference claim-107 is pinned to commit b516646312b44b24c42b608fa9d379922b34ee08.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-16"></a>
## Hallazgo 16 · Uncontrollable ambient clock usage

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The stream generation logic relies on the system's ambient clock via `new Date()`. There is no mechanism to inject a mock clock or provide a fixed reference time, making it impossible to verify stream behavior at specific, reproducible timestamps.

**Impacto:** Verification of time-sensitive stream data is impossible, as the output depends on the non-deterministic wall clock.

**Recomendación original:** Inject a clock provider or pass the current time as an argument to the stream generation logic.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-016` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The stream generation logic relies on the system's ambient clock via `new Date()`. There is no mechanism to inject a mock clock or provide a fixed reference time, making it impossible to verify stream behavior at specific, reproducible timestamps. |
| Ámbito analizado | `app/api/realtime/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/realtime/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_ambient_clock_usage.test.tsx::test_uncontrollable_ambient_clock_usage` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-17"></a>
## Hallazgo 17 · Uncontrolled system clock dependency

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The code reads the ambient system clock directly. Because there is no injected clock or time-provider parameter, tests cannot simulate different years to verify the logic for period boundaries, making the behavior non-deterministic relative to the test environment.

**Impacto:** Tests must rely on system-level clock manipulation (e.g., using fake timers or monkeypatching the global Date object) rather than standard dependency injection, which is fragile and non-idiomatic.

**Recomendación original:** Inject a clock service or accept an optional 'year' parameter that defaults to the current year only if not provided, or better, pass the current date as a dependency.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-017` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The code reads the ambient system clock directly. Because there is no injected clock or time-provider parameter, tests cannot simulate different years to verify the logic for period boundaries, making the behavior non-deterministic relative to the test environment. |
| Ámbito analizado | `app/api/accounting-periods/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/accounting-periods/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrolled_system_clock_dependency.test.tsx::test_uncontrolled_system_clock_dependency` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-18"></a>
## Hallazgo 18 · Uncontrolled global fetch dependency

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The 'send' function is defined locally and calls 'fetch' directly. There is no mechanism to inject a custom fetcher or transport, meaning tests cannot isolate the dialog logic from the network layer without global side effects.

**Impacto:** Tests are forced to rely on global environment manipulation (e.g., jest.spyOn(global, 'fetch')) rather than clean dependency injection, making tests brittle and harder to parallelize.

**Recomendación original:** Refactor the dialog components to accept an optional 'fetcher' or 'apiClient' dependency via props, defaulting to the global fetch if not provided.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-018` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The 'send' function is defined locally and calls 'fetch' directly. There is no mechanism to inject a custom fetcher or transport, meaning tests cannot isolate the dialog logic from the network layer without global side effects. |
| Ámbito analizado | `app/hr/schedules/ScheduleDialogs.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/hr/schedules/ScheduleDialogs.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrolled_global_fetch_dependency.test.tsx::test_uncontrolled_global_fetch_dependency` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-19"></a>
## Hallazgo 19 · Uncontrollable Time Dependency

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically.

**Impacto:** Tests are coupled to the execution time, leading to brittle test suites that fail when run at different times of the month or year.

**Recomendación original:** Inject a clock provider or accept the current date as a prop.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-019` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component reads the ambient system clock via 'new Date()' during initialization. There is no parameter or context provider to inject a specific date, making it impossible to test behavior for different fiscal periods deterministically. |
| Ámbito analizado | `app/accounting/(records)/periods/page.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/accounting/(records)/periods/page.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_time_dependency.test.tsx::test_uncontrollable_time_dependency` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-20"></a>
## Hallazgo 20 · Hardcoded Environment and Filesystem Dependencies

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem.

**Impacto:** The script cannot be tested in a CI/CD pipeline or isolated unit test environment without requiring a live database and filesystem access.

**Recomendación original:** Refactor 'main' to accept a database connection object and an output stream/buffer as arguments instead of constructing them internally.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-020` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The 'main' function reads 'READONLY_DSN_VAR' from 'os.environ' and writes to the path provided in 'sys.argv[1]' using 'Path(out).write_text()'. Because these are hardcoded interactions with the host environment, a test cannot redirect the output to a memory buffer or provide a mock database connection without modifying the global environment or the filesystem. |
| Ámbito analizado | `ai-service/scripts/extract_erp_modules.py` |
| Ámbito del escenario | Focused check of the described component(s): ai-service/scripts/extract_erp_modules.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hardcoded_environment_and_filesystem_dependencie.py::test_hardcoded_environment_and_filesystem_dependencie` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-21"></a>
## Hallazgo 21 · Hard-coded dependency on system clock

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way.

**Impacto:** Tests for dashboard reports are forced to rely on global state manipulation or are restricted to testing only the current date.

**Recomendación original:** Refactor 'getPresetRange' to accept an optional 'now' parameter (a Date object or timestamp) that defaults to 'new Date()' if not provided.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-021` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The function relies on the ambient system clock by calling 'new Date()' at the start of its execution. Because it does not accept a date parameter or a clock interface, it is impossible to exercise the logic for historical dates in a deterministic way. |
| Ámbito analizado | `app/accounting/reports/dashboard/components/dashboard-utils.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/accounting/reports/dashboard/components/dashboard-utils.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_dependency_on_system_clock.test.tsx::test_hard_coded_dependency_on_system_clock` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-22"></a>
## Hallazgo 22 · Hard-coded threading primitives in ModelState

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite.

**Impacto:** Tests cannot synchronize with or observe the internal state transitions of the model loader, leading to non-deterministic test outcomes or the need for brittle sleep-based synchronization.

**Recomendación original:** Refactor ModelState to accept an optional lock and a thread factory or executor in its constructor, allowing tests to inject mock or synchronous implementations.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-022` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component lacks injection points for its concurrency primitives. The constructor creates a threading.Lock, and the lifespan manager creates a threading.Thread, both of which are private to the instance and not configurable by the test suite. |
| Ámbito analizado | `ai-service/inference_server/app.py` |
| Ámbito del escenario | Focused check of the described component(s): ai-service/inference_server/app.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_threading_primitives_in_modelstate.py::test_hard_coded_threading_primitives_in_modelstate` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-23"></a>
## Hallazgo 23 · Uncontrollable time dependency via hardcoded new Date()

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records.

**Impacto:** Tests cannot verify logic dependent on specific transaction dates or simulate past/future states without relying on real-time execution or complex database state manipulation.

**Recomendación original:** Refactor `executeTransformation` to accept an optional `date` parameter or inject a clock provider that defaults to `new Date()` but allows overrides in test environments.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-023` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The `executeTransformation` function performs a direct call to `new Date()` inside a database transaction. Because this is a module-level function without any dependency injection or clock provider parameter, the time of the transaction is fixed to the system clock at the moment of execution, preventing deterministic testing of historical records. |
| Ámbito analizado | `lib/services/purchases/transformation.ts` |
| Ámbito del escenario | Focused check of the described component(s): lib/services/purchases/transformation.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_time_dependency_via_hardcoded_new.test.tsx::test_uncontrollable_time_dependency_via_hardcoded_new` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-24"></a>
## Hallazgo 24 · Uncontrollable heartbeat timer

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals.

**Impacto:** Tests are forced to rely on real-time waits, leading to slow, non-deterministic, and flaky test suites.

**Recomendación original:** Inject a scheduler or timer factory that allows tests to control the passage of time and the execution of periodic tasks.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-024` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component initiates a `setInterval` within the request handler. Because this timer is not injected or managed by a test-aware scheduler, tests cannot trigger heartbeats or observe their timing behavior without waiting for real-time intervals. |
| Ámbito analizado | `app/api/realtime/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/realtime/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_heartbeat_timer.test.tsx::test_uncontrollable_heartbeat_timer` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-25"></a>
## Hallazgo 25 · Uninjectable HTTP client

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance.

**Impacto:** Testing network failure scenarios requires complex transport-level mocking rather than simple client substitution.

**Recomendación original:** Allow the injection of an httpx.Client instance or a factory for the client in the constructor.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-025` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | While the constructor accepts a transport, the client itself is instantiated inside the constructor. This limits the ability to easily swap the entire client for a mock or a test-specific instance. |
| Ámbito analizado | `agents-service/src/agents_service/agent_sql/client.py` |
| Ámbito del escenario | Focused check of the described component(s): agents-service/src/agents_service/agent_sql/client.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uninjectable_http_client.py::test_uninjectable_http_client` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-26"></a>
## Hallazgo 26 · Hard-coded filesystem and environment dependencies

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment.

**Impacto:** Tests cannot exercise failure modes related to missing files, network unavailability, or different model configurations without relying on the actual local filesystem state.

**Recomendación original:** Introduce an abstraction for the filesystem (e.g., a FileSystem port) and allow configuration of environment-dependent settings through the constructor.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-026` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The 'load' method forces 'HF_HUB_OFFLINE' and 'TRANSFORMERS_OFFLINE' to '1' and reads 'adapter_config.json' from a path derived from 'self._settings.adapter_dir'. There is no mechanism to inject a mock filesystem or override these environment settings, locking the component to the local environment. |
| Ámbito analizado | `ai-service/inference_server/engine.py` |
| Ámbito del escenario | Focused check of the described component(s): ai-service/inference_server/engine.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_filesystem_and_environment_dependenci.py::test_hard_coded_filesystem_and_environment_dependenci` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-27"></a>
## Hallazgo 27 · Uncontrollable retry delay

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic.

**Impacto:** Tests for retry behavior are forced to wait for real-time delays, increasing test suite execution time.

**Recomendación original:** Inject a sleeper or clock abstraction into the retry logic to allow tests to advance time or skip delays.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-027` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The _post_with_retry function calls time.sleep directly. There is no mechanism to inject a sleeper or scheduler, making tests that exercise retry logic slow and non-deterministic. |
| Ámbito analizado | `agents-service/src/agents_service/agent_sql/client.py` |
| Ámbito del escenario | Focused check of the described component(s): agents-service/src/agents_service/agent_sql/client.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_uncontrollable_retry_delay.py::test_uncontrollable_retry_delay` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-28"></a>
## Hallazgo 28 · Hard-coded Network Dependency

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts).

**Impacto:** Requires complex network-level mocking (e.g., MSW) rather than simple unit-level dependency substitution.

**Recomendación original:** Extract the fetch logic into a service or repository and inject it as a dependency.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-028` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component encapsulates its data fetching logic internally. Without an injected service or repository, tests cannot mock the network response or simulate failure conditions (e.g., 500 errors, timeouts). |
| Ámbito analizado | `app/accounting/(records)/periods/page.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/accounting/(records)/periods/page.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_network_dependency.test.tsx::test_hard_coded_network_dependency` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-29"></a>
## Hallazgo 29 · Direct dependency on httpx and time.sleep

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance.

**Impacto:** Tests must rely on network access or monkeypatching to verify retry logic, making tests slow and brittle.

**Recomendación original:** Inject an HTTP client interface and a clock/sleeper interface into the client classes.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-029` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The function _post_with_retry uses httpx.Client and time.sleep directly. These are hard-coded dependencies that cannot be substituted per-instance. |
| Ámbito analizado | `agents-service/src/agents_service/agent_sql/client.py` |
| Ámbito del escenario | Focused check of the described component(s): agents-service/src/agents_service/agent_sql/client.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_direct_dependency_on_httpx_and_time_sleep.py::test_direct_dependency_on_httpx_and_time_sleep` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-30"></a>
## Hallazgo 30 · Hard-coded environment and filesystem dependencies

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation.

**Impacto:** Tests cannot run in parallel or in isolation because they share the same global environment and filesystem state, leading to potential race conditions and non-deterministic test outcomes.

**Recomendación original:** Refactor TransformersEngine to accept an environment-provider and a filesystem-gateway interface via the constructor, allowing for in-memory or mock implementations during testing.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-030` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The load() method hard-codes environment variable assignments (HF_HUB_OFFLINE, TRANSFORMERS_OFFLINE) and uses Path objects to read local configuration files. These actions are performed directly on the global environment and local disk, preventing test isolation. |
| Ámbito analizado | `ai-service/inference_server/engine.py` |
| Ámbito del escenario | Focused check of the described component(s): ai-service/inference_server/engine.py |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_hard_coded_environment_and_filesystem_dependenci.py::test_hard_coded_environment_and_filesystem_dependenci` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-31"></a>
## Hallazgo 31 · Direct use of uncontrolled time and timer dependencies

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite.

**Impacto:** Tests for the realtime stream are forced to rely on real-time execution, making them slow, flaky, and unable to verify specific heartbeat logic or timestamp behavior deterministically.

**Recomendación original:** Introduce a timer/clock abstraction (e.g., a Clock interface) that can be injected into the route handler or the hub, allowing tests to provide a virtual clock or a mock timer.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-031` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The component relies on global browser/Node.js APIs (setInterval, Date.now) for its core heartbeat functionality. Because these are invoked directly within the stream's start method without any abstraction or injection, they cannot be mocked or controlled by a test suite. |
| Ámbito analizado | `app/api/realtime/route.ts` |
| Ámbito del escenario | Focused check of the described component(s): app/api/realtime/route.ts |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_direct_use_of_uncontrolled_time_and_timer_depend.test.tsx::test_direct_use_of_uncontrolled_time_and_timer_depend` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

<a id="hallazgo-32"></a>
## Hallazgo 32 · Direct dependency on system clock via new Date()

**Severidad `medium`** · Observación de diseño · Clasificación: `observation` · Estado original: `inconclusive`

### Qué dice el hallazgo

> The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object.

**Impacto:** Tests cannot reliably assert the behavior of the component for specific date ranges because the initial state is coupled to the execution time of the test.

**Recomendación original:** Refactor the component to accept a clock provider or pass the initial dates as props from a parent component that manages the time context.

### Verificación generada

| Campo | Detalle |
|---|---|
| Verificación | `verification-032` |
| Estrategia | Estática sobre AST |
| Regla | `None` |
| Comprueba que | The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' are used as initializers for React state hooks. Since they are hard-coded to call 'new Date()', the component cannot be tested with a fixed or mocked date without global monkeypatching of the Date object. |
| Ámbito analizado | `app/accounting/reports/cash-flow/page.tsx` |
| Ámbito del escenario | Focused check of the described component(s): app/accounting/reports/cash-flow/page.tsx |
| Falla si | The check fails when the described property does not hold. |
| Pasa si | The check passes when the described property holds. |
| Prueba | `tests/test_direct_dependency_on_system_clock_via_new_date.test.tsx::test_direct_dependency_on_system_clock_via_new_date` |

### Qué demuestra esta prueba

- Si falla, la condición denunciada **persiste** en el ámbito comprobado.
- Si pasa, la condición **no se observó** en ese ámbito. No certifica el resto de la arquitectura.
- El `verification_status` original del hallazgo no cambia por ejecutar esta prueba.

### Qué no demuestra

- The test demonstrates the declared condition only within the declared scope; it does not certify the architecture globally.
- The original verification_status of the finding is preserved and is not changed by this test.
- The LLM-authored test may be underconstrained; verify the assertion matches the finding before relying on it.
- Without a green control, a passing test indicates only that absence of the property could not be demonstrated in scope.

### Cómo interpretar su resultado

| Resultado | Significado para este hallazgo |
|---|---|
| `VIOLATION_PRESENT` | La condición denunciada persiste en el ámbito comprobado. Acción: corregir y volver a ejecutar la suite. |
| `EXECUTION_ERROR` | El entorno no pudo certificar esta comprobación (p. ej., el código auditado no importa o no parsea). Revise `results/report.json`. |
| `NOT_VERIFIABLE` | No hay una prueba ejecutable para esta obligación con los datos disponibles. |
| `INCONCLUSIVE` | La prueba no distinguió entre presencia y ausencia de la condición; un pase aislado no prueba una corrección. |

## Limitaciones globales de esta generación

- finding 048c42df-1e95-5fe2-a765-5448b9ff03e8: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 05d00f01-702a-5471-810f-bfec0a5684e0: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 0e9cdece-c5df-5909-a428-9967c3649cbf: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 30ec4048-ca91-5480-b743-19f3b0e1be59: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 36ef754a-bcfc-566b-ad5c-396ab709fd2e: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 68410e01-ab41-5454-a4b6-b8c51fd8067f: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 79153b3d-2b27-5d64-8cbc-3a2b16136b04: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 95f29391-1da6-5d71-a3e1-aaa2bc43bf00: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding aa0c0fd3-cf6f-558c-8489-206f250f1b5e: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding d2329243-7ead-5b6c-a710-f7afdc9a54a7: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding da382520-8739-5a54-95d5-2ace59ade95c: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 0b28531c-db24-5a38-bd04-0c9c8f2ad2bf: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 1139f919-9efe-59e3-b65b-e5dc975ac79f: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 19cb3766-4fa2-5d01-a4d6-5807e52e0412: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 244fd479-3b73-5f07-861e-d4640c59b771: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 5e52c6b6-7372-53af-9d60-faec9406833b: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 7dc9e7c2-cd7b-53aa-92ab-37ef8b83296b: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding adc77723-ccde-5cbd-984e-30f8a0b2aaf7: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding b645d244-846f-5525-978c-74420ad55905: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding bb8e0cc9-6982-5416-8247-2513d915b8af: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding bdf7c55c-947c-5536-9d43-e047e32a3184: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding cea55745-41c9-5f06-8eff-3338bf4eced1: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding def21daa-2f49-5a8b-baf1-942bb6639f67: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding e8a17931-ab81-5fda-9165-af9176f5f40b: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding eab17b12-52d6-592e-b4e5-728cd8f89759: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding f09adba5-be68-55a3-a575-4d711e2d5092: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 2dfbfa8c-bbc8-5409-8531-2d196fa01b69: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding b06c9b34-f049-5d85-bbcc-9bb056a93fe0: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding da735c1f-0928-5eff-9b0b-94c7876cc593: 2 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding e14e7f51-db12-555f-b142-32b2a4f5a24d: 4 evidence reference(s) point to audit-internal artifacts not shipped in the exported audit; their contents were not inspected.
- finding 048c42df-1e95-5fe2-a765-5448b9ff03e8: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding 36ef754a-bcfc-566b-ad5c-396ab709fd2e: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding 68410e01-ab41-5454-a4b6-b8c51fd8067f: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding 79153b3d-2b27-5d64-8cbc-3a2b16136b04: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding 95f29391-1da6-5d71-a3e1-aaa2bc43bf00: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding aa0c0fd3-cf6f-558c-8489-206f250f1b5e: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding d2329243-7ead-5b6c-a710-f7afdc9a54a7: no deterministic verification rule applies (criterion='architectural-boundaries', components=1); LLM will attempt a typescript verification.
- finding 0b28531c-db24-5a38-bd04-0c9c8f2ad2bf: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 1139f919-9efe-59e3-b65b-e5dc975ac79f: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 19cb3766-4fa2-5d01-a4d6-5807e52e0412: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 244fd479-3b73-5f07-861e-d4640c59b771: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 5e52c6b6-7372-53af-9d60-faec9406833b: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 7dc9e7c2-cd7b-53aa-92ab-37ef8b83296b: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding adc77723-ccde-5cbd-984e-30f8a0b2aaf7: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a python verification.
- finding b645d244-846f-5525-978c-74420ad55905: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding bb8e0cc9-6982-5416-8247-2513d915b8af: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a python verification.
- finding bdf7c55c-947c-5536-9d43-e047e32a3184: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding cea55745-41c9-5f06-8eff-3338bf4eced1: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding def21daa-2f49-5a8b-baf1-942bb6639f67: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a python verification.
- finding e8a17931-ab81-5fda-9165-af9176f5f40b: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a python verification.
- finding eab17b12-52d6-592e-b4e5-728cd8f89759: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a python verification.
- finding f09adba5-be68-55a3-a575-4d711e2d5092: no deterministic verification rule applies (criterion='test-controllability', components=1); LLM will attempt a typescript verification.
- finding 2dfbfa8c-bbc8-5409-8531-2d196fa01b69: no deterministic verification rule applies (criterion='test-isolation', components=1); LLM will attempt a python verification.
- finding b06c9b34-f049-5d85-bbcc-9bb056a93fe0: no deterministic verification rule applies (criterion='test-isolation', components=1); LLM will attempt a python verification.
- finding da735c1f-0928-5eff-9b0b-94c7876cc593: no deterministic verification rule applies (criterion='test-isolation', components=1); LLM will attempt a typescript verification.
- finding e14e7f51-db12-555f-b142-32b2a4f5a24d: no deterministic verification rule applies (criterion='test-isolation', components=1); LLM will attempt a typescript verification.
- Local execution is disabled; the suite is packaged without in-loop validation. Run it on the target machine with .tallercito/run.bat (or run.sh).

## Cómo interpretar el conjunto

| Código de salida | Significado |
|---|---|
| `0` | Ninguna violación observada en las pruebas ejecutadas (no implica conformidad total). |
| `1` | Al menos una violación detectada; ver `results/report.json` para el detalle. |
| `2` | Error de entorno/ejecución o ninguna verificación pudo certificarse. |

## Regenerar esta suite

```bash
uv run python -m server.agents.finding_test_generation.cli generate \
  --findings fixtures/audit_140/findings.json \
  --repo appdata/workspace/1454248654-redsquirrelx-urban-mesh \
  --output ./artifacts/audit-140
```

Los resultados de la ejecución local se escriben en `.tallercito/results/` y nunca modifican el código fuente.
