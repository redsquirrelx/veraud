import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ModelListItem } from "../../../../frontend/src/pages/settings/ModelListItem.tsx"
import { changeLanguage } from "../../../../frontend/src/shared/i18n/index.ts"

describe("ModelListItem", () => {
  it("shows the name, provider and usage", () => {
    render(<ModelListItem name="gpt-4o" provider="OpenAI" inUse onEdit={() => {}} onRemove={() => {}} />)

    expect(screen.getByText("gpt-4o")).toBeDefined()
    expect(screen.getByText("OpenAI")).toBeDefined()
    expect(screen.getByText("In use")).toBeDefined()
    expect(screen.getByRole("button", { name: "Remove gpt-4o" })).toBeDefined()
  })

  it("removes without toggling the row", async () => {
    const onRemove = vi.fn()
    const onToggle = vi.fn()
    render(
      <div role="option" aria-selected={false} tabIndex={0} onClick={onToggle}>
        <ModelListItem name="gpt-4o" provider="OpenAI" inUse={false} onEdit={() => {}} onRemove={onRemove} />
      </div>
    )

    await userEvent.click(screen.getByRole("button", { name: "Remove gpt-4o" }))

    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it("edits without toggling the row", async () => {
    const onEdit = vi.fn()
    const onToggle = vi.fn()
    render(
      <div role="option" aria-selected={false} tabIndex={0} onClick={onToggle}>
        <ModelListItem name="gpt-4o" provider="OpenAI" inUse={false} onEdit={onEdit} onRemove={() => {}} />
      </div>
    )

    await userEvent.click(screen.getByRole("button", { name: "Edit gpt-4o" }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it("translates chrome to Spanish", async () => {
    await changeLanguage("es")
    render(<ModelListItem name="gpt-4o" provider="OpenAI" inUse onEdit={() => {}} onRemove={() => {}} />)

    expect(screen.getByText("gpt-4o")).toBeDefined()
    expect(screen.getByText("OpenAI")).toBeDefined()
    expect(screen.getByText("En uso")).toBeDefined()
    expect(screen.getByRole("button", { name: "Editar gpt-4o" })).toBeDefined()
    expect(screen.getByRole("button", { name: "Eliminar gpt-4o" })).toBeDefined()

    await changeLanguage("en")
  })
})
