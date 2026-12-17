import { expect, test as base, type Page, type TestInfo, type Locator } from "@playwright/test"

export { expect }
export type { Page, TestInfo }

/** Every passing black-box test receives a stable end-state screenshot.
 *  Tests with important transient states should also call captureEvidence at
 *  those checkpoints so intermediate outcomes are not lost. */
// The browser clock is frozen so relative dates and elapsed times render the
// same on every run (the seeded fixture uses the same fixed reference).
export const FIXED_NOW = new Date("2026-12-04T19:30:17.703Z")

export const test = base.extend({
  page: async ({ context }, use, testInfo) => {
    // Evidence must be reproducible: kill every animation/transition at the
    // source and hide native scrollbars, whose fade state is not CSS.
    await context.addInitScript(() => {
      const style = document.createElement("style")
      style.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; } ::-webkit-scrollbar { display: none !important; }"
      document.addEventListener("DOMContentLoaded", () => document.head.append(style), { once: true })
    })
    const page = await context.newPage()
    await page.clock.setFixedTime(FIXED_NOW)
    await page.emulateMedia({ reducedMotion: "reduce" })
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
  await waitForNetworkQuiet(page)
  await waitForDomQuiet(page)
  await page.evaluate(() => new Promise<void>((settle) => {
    requestAnimationFrame(() => requestAnimationFrame(() => settle()))
  }))
  await waitForVisualStability(page, target)
  // Dates are rendered in <time> elements: mask them so no wall-clock value
  // leaks into the evidence (dates live in the README, not in the artifacts).
  const body = await page.screenshot({
    animations: "disabled",
    caret: "hide",
    timeout: 15_000,
    mask: [page.locator("time")],
    maskColor: "#d0d0d0",
  })
  await testInfo.attach(name, { body, contentType: "image/png" })
}

async function waitForNetworkQuiet(page: Page, quietMs = 300, timeoutMs = 5000) {
  // Late responses re-render the page after the assertions: wait until no
  // request has been in flight for a quiet window before capturing.
  let active = 0
  let lastActivity = Date.now()
  const bump = (delta: number) => {
    active += delta
    lastActivity = Date.now()
  }
  const onRequest = () => bump(1)
  const onDone = () => bump(-1)
  page.on("request", onRequest)
  page.on("requestfinished", onDone)
  page.on("requestfailed", onDone)
  try {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (active <= 0 && Date.now() - lastActivity >= quietMs) return
      await new Promise((resolveWait) => setTimeout(resolveWait, 50))
    }
  } finally {
    page.off("request", onRequest)
    page.off("requestfinished", onDone)
    page.off("requestfailed", onDone)
  }
}

async function waitForDomQuiet(page: Page, quietMs = 300, timeoutMs = 3000) {
  // JS-driven rendering (progressive code viewers, counters) keeps mutating
  // the DOM after the network settles; wait for a mutation-free window.
  await page.evaluate(({ quietMs, timeoutMs }) => new Promise<void>((resolve) => {
    let timer = window.setTimeout(done, quietMs)
    const cap = window.setTimeout(done, timeoutMs)
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(done, quietMs)
    })
    function done() {
      observer.disconnect()
      window.clearTimeout(timer)
      window.clearTimeout(cap)
      resolve()
    }
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true })
  }), { quietMs, timeoutMs })
}

async function waitForVisualStability(page: Page, target?: Locator) {  const probe = async (root: Element | null) => {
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

