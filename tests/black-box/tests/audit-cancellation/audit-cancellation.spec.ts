import { test, expect, type Page, captureEvidence } from "../../runner/helpers/test.ts"
import { seed } from "../../runner/helpers/helpers.ts"

async function openExplorerAndSelect(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name: "Executions" }).click()
  const dialog = page.getByRole("dialog", { name: "Execution Explorer" })
  await dialog.getByRole("button", { name }).click()
  return dialog
}

test.describe("Cancel audit from the explorer", () => {
  test("keeping a running audit dismisses confirmation without requesting cancellation", async ({ page }, testInfo) => {
    await page.goto(`/projects/${seed.projectId}`)
    const dialog = await openExplorerAndSelect(page, new RegExp(`Maintainability · #${seed.executions.runningAudit}`))

    await dialog.getByRole("button", { name: "Cancel audit" }).click()
    const confirmDialog = page.getByRole("dialog", { name: "Cancel audit?" })
    await expect(confirmDialog).toBeVisible()
    await captureEvidence(page, testInfo, "cancellation-confirmation", confirmDialog)
    await confirmDialog.getByRole("button", { name: "Keep running" }).click()

    await expect(confirmDialog).toHaveCount(0)
    await expect(dialog.getByRole("button", { name: "Cancel audit" })).toBeVisible()
    await expect(dialog.getByText("Running", { exact: true }).first()).toBeVisible()
    await captureEvidence(page, testInfo, "running-audit-cancellation-dismissed", dialog)
  })

  test("a running audit shows the cancel action and asks for confirmation", async ({ page }, testInfo) => {
    await page.goto(`/projects/${seed.projectId}`)
    const dialog = await openExplorerAndSelect(page, new RegExp(`Maintainability · #${seed.executions.cancelAudit}`))

    const cancel = dialog.getByRole("button", { name: "Cancel audit" })
    await expect(cancel).toBeVisible()

    await cancel.click()
    const confirmDialog = page.getByRole("dialog", { name: "Cancel audit?" })
    await expect(confirmDialog).toBeVisible()
    await captureEvidence(page, testInfo, "cancellation-confirmation", confirmDialog)
    await confirmDialog.getByRole("button", { name: "Confirm cancellation" }).click()

    // The server persisted cancellation_requested_at, so the action disappears.
    await expect(dialog.getByRole("button", { name: "Cancel audit" })).toHaveCount(0)
    await captureEvidence(page, testInfo, "confirmed-cancellation-action-removed", dialog)
  })

  test("agents cannot be cancelled", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}`)
    const dialog = await openExplorerAndSelect(page, /Verification Suite/)
    await expect(dialog.getByRole("button", { name: "Cancel audit" })).toHaveCount(0)
  })

  test("completed audits are not cancellable", async ({ page }) => {
    await page.goto(`/projects/${seed.projectId}`)
    const dialog = await openExplorerAndSelect(page, new RegExp(`#${seed.executions.jointCompletedMaintainability}`))
    await expect(dialog.getByRole("button", { name: "Cancel audit" })).toHaveCount(0)
  })
})

