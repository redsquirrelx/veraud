import { test, expect } from "@playwright/test"
import { useSpanish } from "./helpers.ts"

test.describe("Manual de usuario", () => {
  test("empty search shows a recoverable no-results state", async ({ page }) => {
    await useSpanish(page)
    await page.goto("/")
    await page.getByRole("button", { name: "Manual de usuario" }).first().click()

    const modal = page.getByRole("dialog", { name: "Manual de usuario" })
    const search = modal.getByRole("searchbox", { name: "Buscar en el manual…" })
    await search.fill("no existe ninguna sección con este texto")
    await expect(modal.locator(".help-explorer-index").getByText("No hay secciones que coincidan con la búsqueda.").first()).toBeVisible()
    await search.clear()
    await expect(modal.getByRole("heading", { name: "1. Inicio rápido" })).toBeVisible()
  })

  test("explora el manual por secciones, búsqueda y abre la página completa", async ({ page }) => {
    await useSpanish(page)
    await page.goto("/")

    await page.getByRole("button", { name: "Manual de usuario" }).first().click()

    const modal = page.getByRole("dialog", { name: "Manual de usuario" })
    const index = modal.locator(".help-explorer-index")
    await expect(modal).toBeVisible()
    await expect(modal.getByRole("heading", { name: "1. Inicio rápido" })).toBeVisible()
    await expect(modal.getByText(/1 de 8/)).toBeVisible()

    await index.getByRole("button", { name: "4. Auditorías" }).click()
    await expect(modal.getByRole("heading", { name: "4. Auditorías" })).toBeVisible()

    await modal.getByRole("searchbox", { name: "Buscar en el manual…" }).fill("suite")
    await expect(index.getByRole("button", { name: "6. Suite de verificación" })).toBeVisible()
    await expect(index.getByRole("button", { name: "1. Inicio rápido" })).toHaveCount(0)

    await index.getByRole("button", { name: "6. Suite de verificación" }).click()
    await expect(modal.getByRole("heading", { name: "6. Suite de verificación" })).toBeVisible()

    await modal.getByRole("button", { name: "Abrir manual completo" }).click()

    await expect(page).toHaveURL(/\/ayuda$/)
    await expect(modal).toHaveCount(0)
    await expect(page.getByRole("heading", { level: 1, name: "Manual de usuario" })).toBeVisible()
    await expect(page.locator(".help-page").getByRole("link", { name: "1. Inicio rápido" })).toHaveAttribute("href", "#quickstart")
  })
})
