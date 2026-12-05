import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { changeLanguage, initializeI18n } from "../../../../frontend/src/shared/i18n/index.ts"
import { HelpPage } from "../../../../frontend/src/pages/help/HelpPage.tsx"

beforeAll(async () => {
  await initializeI18n("es")
})

afterEach(async () => {
  await initializeI18n("en")
})

describe("HelpPage", () => {
  it("muestra el manual en español con índice y secciones", () => {
    render(<HelpPage />)
    expect(screen.getByRole("heading", { level: 1, name: "Manual de usuario" })).toBeVisible()
    expect(screen.getByRole("link", { name: "1. Inicio rápido" })).toHaveAttribute("href", "#quickstart")
    expect(screen.getByRole("heading", { name: "4. Auditorías" })).toBeVisible()
    expect(screen.queryByText(/FindingTestGenerationAgent|TestabilityProbeAgent/)).toBeNull()
    expect(screen.getByRole("img", { name: /Diagrama del flujo de Analizar/ })).toHaveAttribute("src", "/manual/flujo-analizar.svg")
    expect(screen.getByText(/Figura 13\. Tarjeta/)).toBeVisible()
  })

  it("muestra el mismo manual en inglés", async () => {
    await changeLanguage("en")
    render(<HelpPage />)
    expect(screen.getByRole("heading", { level: 1, name: "User manual" })).toBeVisible()
    expect(screen.getByRole("heading", { name: "6. Verification suite" })).toBeVisible()
  })
})
