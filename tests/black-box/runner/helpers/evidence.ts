import { expect, test as base, type Page, type TestInfo, type Locator } from "@playwright/test"

export { expect }
export type { Page, TestInfo }

/** Every passing black-box test receives a stable end-state screenshot.
 *  Tests with important transient states should also call captureEvidence at
 *  those checkpoints so intermediate outcomes are not lost. */
export const test = base.extend({
  page: async ({ context }, use, testInfo) => {
    const page = await context.newPage()
    try {
      await use(page)
      if (!page.isClosed()) await captureEvidence(page, testInfo, "final-state")
    } finally {
      if (!page.isClosed()) await page.close()
    }
  },
})

export async function captureEvidence(
  page: Page,
  testInfo: TestInfo,
  name: string,
  target?: Locator,
  options: { pauseToast?: boolean } = {},
) {
  if (target) {
    await target.waitFor({ state: "visible" })
    if (options.pauseToast) await target.hover()
  }
  await waitForVisualStability(page, target)
  const body = await page.screenshot({ animations: "allow", caret: "hide", timeout: 15_000 })
  await testInfo.attach(name, { body, contentType: "image/png" })
}

async function waitForVisualStability(page: Page, target?: Locator) {
  const probe = async (root: Element | null) => {
    const element = root ?? document.documentElement
    return new Promise<void>((resolve, reject) => {
      let settledFrames = 0
      const deadline = performance.now() + 10_000

      const check = () => {
        const active = element.getAnimations({ subtree: true }).filter((animation) => {
          const timing = animation.effect?.getComputedTiming()
          return (animation.playState === "running" || animation.playState === "pending")
            && timing?.iterations !== Infinity
        })

        if (active.length === 0) settledFrames += 1
        else settledFrames = 0

        if (settledFrames >= 2) {
          resolve()
          return
        }
        if (performance.now() >= deadline) {
          reject(new Error("The interface did not reach visual stability before the wait timeout."))
          return
        }
        requestAnimationFrame(check)
      }

      requestAnimationFrame(check)
    })
  }

  // Observe the full document so ancestor opacity/transform transitions are
  // included even when the requested target is only a button or toast node.
  await page.evaluate(probe, null)
}

