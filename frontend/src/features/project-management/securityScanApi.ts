import { backendHttpUrl, requestJson } from "../../infrastructure/http-client/httpClient.ts"

export interface SecurityScanFinding {
  rule_id: string
  rule_name: string
  severity: string
  category: string
  owasp_category: string
  file_path: string
  line_number: number
  snippet: string
  matched_text: string
}

export interface SecurityScanResult {
  run_id: string
  scan_id?: string | null
  status: string
  termination_reason: string
  baseline_commit?: string | null
  checked_commit?: string | null
  scanned_files: number
  findings: SecurityScanFinding[]
  sha256?: string | null
  summary_path?: string | null
  result_path?: string | null
  limitations: string[]
  action?: string
}

export function startSecurityScan(projectId: number, auditId: number) {
  return requestJson<SecurityScanResult>(`/api/projects/${projectId}/audits/${auditId}/security-scan`,
    "Could not start the security scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
}

export function getSecurityScan(projectId: number, auditId: number) {
  return requestJson<SecurityScanResult>(`/api/projects/${projectId}/audits/${auditId}/security-scan`,
    "Could not load the security scan")
}

export async function downloadSecurityScan(projectId: number, auditId: number) {
  const response = await fetch(`${backendHttpUrl()}/api/projects/${projectId}/audits/${auditId}/security-scan.json`)
  if (!response.ok) throw new Error(`Could not download the security scan (${response.status})`)
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `security-scan-${auditId}.json`
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
