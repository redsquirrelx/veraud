import { test, expect, type Locator, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { seed, useSpanish } from "./helpers.ts"

/** Opt-in: regenerates the figures used by manual/fuentes/usuario.md and the in-app manual.
 *  Uses the isolated synthetic stack, so no developer database or provider is touched. */
const here = dirname(fileURLToPath(import.meta.url))
const figures = resolve(here, "..", "..", "frontend", "public", "manual")
const generate = process.env.VERAUD_MANUAL_SCREENSHOTS === "1"

async function capture(page: Page, name: string, target?: Locator) {
  mkdirSync(figures, { recursive: true })
  const path = join(figures, name)
  if (target) await target.screenshot({ path })
  else await page.screenshot({ path })
}

test.describe("Manual figures", () => {
  test.skip(!generate, "Set VERAUD_MANUAL_SCREENSHOTS=1 to regenerate the manual figures")
  test.use({ viewport: { width: 1440, height: 900 } })
  test.beforeEach(async ({ page }) => { await useSpanish(page) })

  test("registration and project list", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator(".registration-form")).toBeVisible()
    await capture(page, "registro.png")
    const list = page.locator(".project-list").locator("..")
    await expect(list).toBeVisible()
    await capture(page, "proyectos.png", list)
  })

  test("project header and overview", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}`)
    const header = page.locator(".project-context-header")
    await expect(header).toBeVisible()
    await capture(page, "cabecera.png", header)
    const overview = page.locator(".project-body")
    await expect(overview).toBeVisible()
    await capture(page, "resumen.png", overview)
  })

  test("architecture context and structural graph", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}/architecture-context`)
    await expect(page.getByRole("heading", { name: "Contexto de arquitectura" }).first()).toBeVisible()
    await expect(page.getByText(/Cargando versión/i)).toHaveCount(0)
    await capture(page, "contexto.png")
    await page.goto(`/projects/${seed.projectId}/graph`)
    const graph = page.locator(".project-structural-graph")
    await expect(graph).toBeVisible()
    await capture(page, "grafo.png", graph)
  })

  test("audit setup and history", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}/analysis`)
    await page.getByRole("button", { name: "Configurar auditoría" }).click()
    const dialog = page.getByRole("dialog", { name: "Configurar auditoría" })
    await expect(dialog).toBeVisible()
    await capture(page, "configurar-auditoria.png", dialog)
    await dialog.getByRole("button", { name: /Cancelar|Cerrar/ }).first().click()
    await page.goto(`/projects/${seed.projectId}/audits`)
    await expect(page.locator("article.quality-audit-run-row").first()).toBeVisible()
    await capture(page, "historial-auditorias.png")
  })

  test("audit results and verification suite", async ({ page }) => {
    const auditId = seed.executions.jointCompletedMaintainability
    await page.goto(`/projects/${seed.projectId}/audits/${auditId}`)
    await expect(page.getByRole("heading", { name: new RegExp(`#${auditId}`) }).first()).toBeVisible()
    await capture(page, "resultados.png")
    await page.getByRole("tab", { name: "Verificación" }).click()
    await expect(page.getByRole("tabpanel", { name: "Verificación" })).toBeVisible()
    await capture(page, "suite.png")
  })

  test("settings agents tab", async ({ page }) => {
    await page.goto("/settings")
    const tablist = page.getByRole("tablist", { name: "Secciones de configuración" })
    await tablist.getByRole("tab", { name: "Agentes", exact: true }).click()
    await expect(page.getByRole("tabpanel", { name: "Agentes" })).toBeVisible()
    await expect(page.getByRole("heading", { name: /Contexto arquitectónico|Architecture context/i }).first()).toBeVisible()
    await capture(page, "configuracion.png")
  })
})
