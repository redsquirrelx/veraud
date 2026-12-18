import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { changeLanguage } from "../../../../frontend/src/shared/i18n/index.ts"
import { SecurityScanWorkspace } from "../../../../frontend/src/features/project-management/SecurityScanWorkspace.tsx"
import { downloadSecurityScan, getSecurityScan, startSecurityScan, type SecurityScanResult } from "../../../../frontend/src/features/project-management/securityScanApi.ts"
import { useAuditSourceFile } from "../../../../frontend/src/features/project-management/useAuditSourceFile.ts"

vi.mock("../../../../frontend/src/features/project-management/securityScanApi.ts", () => ({ startSecurityScan: vi.fn(), getSecurityScan: vi.fn(), downloadSecurityScan: vi.fn() }))
vi.mock("../../../../frontend/src/features/project-management/useAuditSourceFile.ts", () => ({ useAuditSourceFile: vi.fn() }))

const completed: SecurityScanResult = {
  run_id: "run-1", scan_id: "scan-1", status: "scanned", termination_reason: "security_scan_completed",
  baseline_commit: "b".repeat(40), checked_commit: "b".repeat(40), scanned_files: 2,
  findings: [{ rule_id: "SQLI-001", rule_name: "SQL Injection", severity: "HIGH", category: "SQL Injection",
    owasp_category: "A03:2025", file_path: "bad.ts", line_number: 3, snippet: "query", matched_text: "${id}" }],
  sha256: "a".repeat(64), limitations: ["DAST no ejecutado"],
}

beforeEach(async () => {
  await changeLanguage("en")
  vi.clearAllMocks()
  vi.mocked(useAuditSourceFile).mockReturnValue({
    file: { path: "bad.ts", content: "one\ntwo\nconst query = input;\nfour", size: 36, commitHash: "b".repeat(40) },
    loading: false, failed: false, retry: vi.fn(),
  })
})
afterEach(() => { cleanup() })

it("runs the deterministic SAST scan and offers the immutable result for download", async () => {
  vi.mocked(getSecurityScan).mockResolvedValue({ ...completed, status: "not_run", findings: [], limitations: [] })
  vi.mocked(startSecurityScan).mockResolvedValue(completed)
  vi.mocked(downloadSecurityScan).mockResolvedValue(undefined)
  render(<SecurityScanWorkspace projectId={1} auditId={2} baseline={"b".repeat(40)} enabled />)
  expect(await screen.findByRole("button", { name: "Run SAST scan" })).toBeEnabled()
  const user = userEvent.setup()
  await user.click(screen.getByRole("button", { name: "Run SAST scan" }))
  const candidate = await screen.findByRole("button", { name: /bad\.ts.*Line 3/ })
  await user.click(candidate)
  expect(screen.getByRole("heading", { level: 4, name: /SQLI-001.*SQL Injection/ })).toBeVisible()
  expect(screen.getByText("${id}")).toBeVisible()
  await user.click(screen.getByRole("button", { name: "View source at scanned commit" }))
  await waitFor(() => expect(document.querySelector(".ui-code-body")?.textContent).toContain("const query = input;"))
  expect(screen.getByText("Back to detail")).toBeVisible()
  await user.click(screen.getByRole("button", { name: "Back to detail" }))
  await user.click(screen.getByRole("button", { name: "Back to candidates" }))
  expect(screen.getByRole("button", { name: /bad\.ts.*Line 3/ })).toBeVisible()
  const download = screen.getByRole("button", { name: "Download results" })
  expect(download).toBeEnabled()
  await user.click(download)
  expect(downloadSecurityScan).toHaveBeenCalledWith(1, 2)
})

it("filters and paginates large result sets without changing the scan total", async () => {
  const many: SecurityScanResult = { ...completed, findings: Array.from({ length: 63 }, (_, index) => ({
    ...completed.findings[0]!, rule_id: index % 2 ? "SQLI-001" : "DESER-001", file_path: `src/file-${index}.ts`, line_number: index + 1,
  })) }
  vi.mocked(getSecurityScan).mockResolvedValue(many)
  render(<SecurityScanWorkspace projectId={1} auditId={2} baseline={"b".repeat(40)} enabled />)
  expect(await screen.findByText("63", { selector: ".sast-metric strong" })).toBeVisible()
  expect(screen.getByText("63 of 63 candidates")).toBeVisible()
  const user = userEvent.setup()
  await user.selectOptions(screen.getByLabelText("Rule"), "DESER-001")
  await waitFor(() => expect(document.querySelector(".sast-result-count")?.textContent).toContain("32 of 63"))
  expect(screen.getAllByRole("button", { name: /Line/ })).toHaveLength(32)
})
