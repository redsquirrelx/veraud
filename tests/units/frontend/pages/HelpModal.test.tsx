import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { initializeI18n } from "../../../../frontend/src/shared/i18n/index.ts"
import { HelpModal } from "../../../../frontend/src/pages/help/HelpModal.tsx"

beforeAll(async () => {
  await initializeI18n("es")
})

afterEach(async () => {
  await initializeI18n("es")
})

function renderModal(onClose = vi.fn()) {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={["/"]}>
    <Routes>
      <Route path="/" element={<HelpModal open onClose={onClose} />} />
      <Route path="/ayuda" element={<p>Página completa del manual</p>} />
    </Routes>
  </MemoryRouter>)
  const modal = screen.getByRole("dialog", { name: "Manual de usuario" })
  return { user, onClose, modal, index: within(modal).getByRole("navigation", { name: "Contenido" }) }
}

describe("HelpModal", () => {
  it("muestra una sola sección y permite navegar por el índice", async () => {
    const { user, modal, index } = renderModal()
    expect(within(modal).getByRole("heading", { name: "1. Inicio rápido" })).toBeVisible()
    expect(within(modal).getByText(/1 de 8/)).toBeVisible()

    await user.click(within(index).getByRole("button", { name: "4. Auditorías" }))

    expect(within(modal).getByRole("heading", { name: "4. Auditorías" })).toBeVisible()
    expect(within(modal).queryByRole("heading", { name: "1. Inicio rápido" })).toBeNull()
    expect(within(index).getByRole("button", { name: "4. Auditorías" })).toHaveAttribute("aria-current", "true")
    expect(within(modal).getByText(/4 de 8/)).toBeVisible()
  })

  it("filtra por título y contenido, y permite ocultar el índice", async () => {
    const { user, modal, index } = renderModal()
    await user.type(within(modal).getByRole("searchbox", { name: "Buscar en el manual…" }), "suite")

    expect(within(index).getByRole("button", { name: "6. Suite de verificación" })).toBeVisible()
    expect(within(index).queryByRole("button", { name: "1. Inicio rápido" })).toBeNull()

    await user.click(within(modal).getByRole("button", { name: "Ocultar índice" }))
    expect(screen.queryByRole("navigation", { name: "Contenido" })).toBeNull()
    await user.click(within(modal).getByRole("button", { name: "Mostrar índice" }))
    expect(screen.getByRole("navigation", { name: "Contenido" })).toBeVisible()
  })

  it("muestra las figuras con texto alternativo y captión en el explorador", () => {
    const { modal } = renderModal()
    expect(within(modal).getByRole("img", { name: /Diagrama del flujo de Analizar/ })).toHaveAttribute("src", "/manual/flujo-analizar.svg")
    expect(within(modal).getByText("Figura 1. «Analizar» comprueba el acceso antes de crear el grafo.")).toBeVisible()
    expect(within(modal).getByText(/Importante: «Analizar» sigue tres pasos/)).toHaveClass("help-reader-important")
  })

  it("navega con Anterior/Siguiente y abre el manual completo", async () => {
    const { user, onClose, modal } = renderModal()

    await user.click(within(modal).getByRole("button", { name: "Siguiente" }))
    expect(within(modal).getByRole("heading", { name: "2. Tus proyectos" })).toBeVisible()
    await user.click(within(modal).getByRole("button", { name: "Anterior" }))
    expect(within(modal).getByRole("heading", { name: "1. Inicio rápido" })).toBeVisible()

    await user.click(within(modal).getByRole("button", { name: "Abrir manual completo" }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(await screen.findByText("Página completa del manual")).toBeVisible()
  })
})
