import { test, expect } from "../../runner/helpers/test.ts"
import { seed } from "../../runner/helpers/helpers.ts"

test.describe("Architecture context alternatives", () => {
  test("renders partial coverage distinctly from completed coverage assessment", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}/architecture-context`)

    await expect(page.getByText("partial", { exact: true })).toBeVisible()
    const coverage = page.getByRole("region", { name: "Coverage" })
    await expect(coverage.getByText("Partial", { exact: true })).toBeVisible()
    await expect(page.getByText("Coverage context exhausted", { exact: true })).toBeVisible()
    await expect(coverage.getByRole("progressbar", { name: "Coverage" })).toHaveAttribute("aria-valuenow", "14")
    await expect(page.getByRole("button", { name: /Gateway/ })).toBeVisible()
    await expect(page.getByRole("button", { name: /Relationships/ })).toBeVisible()
  })
})

