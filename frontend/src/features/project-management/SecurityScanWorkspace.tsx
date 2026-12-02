import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { Badge, Button, Pagination, Spinner } from "../../shared/ui-kit/index.ts"
import { ArrowRightIcon, ChevronLeftIcon, CloneIcon, ShieldIcon } from "../../shared/ui-kit/icons.tsx"
import { AuditEvidenceCode } from "./AuditEvidenceCode.tsx"
import type { AgentEvidence } from "./auditAgentEvidence.ts"
import { downloadSecurityScan, getSecurityScan, startSecurityScan, type SecurityScanFinding, type SecurityScanResult } from "./securityScanApi.ts"
import "./SecurityScanWorkspace.css"

const PAGE_SIZE = 50
const EMPTY_FINDINGS: SecurityScanFinding[] = []
type View = "list" | "detail" | "source"
type GroupBy = "rule" | "file"

function severityTone(value: string): "danger" | "warning" | "info" | "neutral" {
  const severity = value.toLowerCase()
  if (["critical", "high", "error"].includes(severity)) return "danger"
  if (["medium", "moderate"].includes(severity)) return "warning"
  if (["low", "info"].includes(severity)) return "info"
  return "neutral"
}

function candidateEvidence(finding: SecurityScanFinding, commit: string, index: number): AgentEvidence {
  const id = `${finding.rule_id}:${finding.file_path}:${finding.line_number}:${index}`
  return {
    id, agentId: "sast", invocationId: null, kind: "file", source: finding.file_path,
    content: finding.snippet, startLine: finding.line_number, endLine: finding.line_number,
    commit, toolCallId: null, symbolIds: [], commitVerification: "verified",
  }
}

export function SecurityScanWorkspace({ projectId, auditId, baseline, enabled }: {
  projectId: number, auditId: number, baseline: string | null, enabled: boolean
}) {
  const { t } = useTranslation("projects")
  const [result, setResult] = useState<SecurityScanResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [severity, setSeverity] = useState("")
  const [rule, setRule] = useState("")
  const [groupBy, setGroupBy] = useState<GroupBy>("rule")
  const [page, setPage] = useState(1)
  const [view, setView] = useState<View>("list")
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inspectorBackRef = useRef<HTMLButtonElement>(null)
  const returnScroll = useRef(0)
  const returnFocus = useRef<string | null>(null)

  useEffect(() => {
    let live = true
    if (!enabled) return () => { live = false }
    getSecurityScan(projectId, auditId).then((state) => {
      if (live) { setResult(state); setError(null) }
    }).catch((cause: unknown) => {
      if (live) setError(cause instanceof Error ? cause.message : t("securityScanWorkspace.loadError"))
    })
    return () => { live = false }
  }, [projectId, auditId, enabled, t])

  const findings = result?.findings ?? EMPTY_FINDINGS
  const scannedCommit = result?.checked_commit ?? null
  const severities = useMemo(() => [...new Set(findings.map((item) => item.severity))].sort(), [findings])
  const rules = useMemo(() => [...new Set(findings.map((item) => item.rule_id))].sort(), [findings])
  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase()
    return findings.map((finding, index) => ({ finding, index })).filter(({ finding }) =>
      (!needle || [finding.rule_id, finding.rule_name, finding.file_path].some((value) => value.toLocaleLowerCase().includes(needle)))
      && (!severity || finding.severity === severity) && (!rule || finding.rule_id === rule))
  }, [findings, search, severity, rule])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const groups = useMemo(() => {
    const map = new Map<string, typeof pageItems>()
    for (const item of pageItems) {
      const key = groupBy === "rule" ? item.finding.rule_id : item.finding.file_path
      map.set(key, [...(map.get(key) ?? []), item])
    }
    return [...map.entries()]
  }, [pageItems, groupBy])
  const selected = selectedIndex === null ? null : findings[selectedIndex] ?? null
  const selectedEvidence = selected && scannedCommit && selectedIndex !== null
    ? candidateEvidence(selected, scannedCommit, selectedIndex) : null

  useEffect(() => {
    if (view === "list") {
      if (listRef.current) listRef.current.scrollTop = returnScroll.current
      if (returnFocus.current) document.getElementById(returnFocus.current)?.focus()
    } else inspectorBackRef.current?.focus()
  }, [view])

  const copy = useCallback(async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      window.setTimeout(() => setCopied((current) => current === key ? null : current), 1600)
    } catch { setError(t("securityScanWorkspace.copyError")) }
  }, [t])

  const run = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      const next = await startSecurityScan(projectId, auditId)
      setResult(next)
      setView("list")
      setSelectedIndex(null)
      setSearch(""); setSeverity(""); setRule(""); setPage(1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("securityScanWorkspace.actionError"))
    } finally { setBusy(false) }
  }, [projectId, auditId, t])

  const download = useCallback(async () => {
    setDownloading(true)
    setError(null)
    try { await downloadSecurityScan(projectId, auditId) }
    catch (cause) { setError(cause instanceof Error ? cause.message : t("securityScanWorkspace.actionError")) }
    finally { setDownloading(false) }
  }, [projectId, auditId, t])

  const goBack = () => setView(view === "source" ? "detail" : "list")
  const selectCandidate = (event: MouseEvent<HTMLButtonElement>) => {
    returnScroll.current = listRef.current?.scrollTop ?? 0
    returnFocus.current = event.currentTarget.id
    setSelectedIndex(Number(event.currentTarget.dataset.candidateIndex))
    setView("detail")
  }
  const status = busy ? "running" : error && result === null ? "failed"
    : result?.status === "scanned" ? "complete" : result?.status === "failed" ? "failed" : "notRun"

  return <section className="sast-explorer" aria-label={t("securityScanWorkspace.title")}>
    <section className="sast-overview" aria-labelledby="sast-overview-title">
      <header className="sast-overview-heading">
        <div><span className="sast-eyebrow"><ShieldIcon /> SAST SECURITY EXPLORER</span>
          <h3 id="sast-overview-title">{t("securityScanWorkspace.title")}</h3>
          <p>{t("securityScanWorkspace.description")}</p></div>
        <Badge tone={status === "complete" ? "success" : status === "failed" ? "danger" : status === "running" ? "info" : "neutral"} dot>
          {t(`securityScanWorkspace.status.${status}`)}
        </Badge>
      </header>
      <div className="sast-overview-meta">
        <div className="sast-metrics">
          <div className="sast-metric"><span>{t("securityScanWorkspace.files")}</span><strong>{result?.status === "scanned" ? result.scanned_files.toLocaleString() : "—"}</strong></div>
          <div className="sast-metric"><span>{t("securityScanWorkspace.findings")}</span><strong>{result?.status === "scanned" ? findings.length.toLocaleString() : "—"}</strong></div>
        </div>
        <div className="sast-identifiers">
          <div><span>{t("securityScanWorkspace.commit")}</span><div><code title={scannedCommit ?? baseline ?? undefined}>{(scannedCommit ?? baseline)?.slice(0, 12) ?? t("securityScanWorkspace.notReported")}</code>
            {(scannedCommit ?? baseline) && <button type="button" className="sast-copy" aria-label={t("securityScanWorkspace.copyCommit")} onClick={() => void copy((scannedCommit ?? baseline)!, "commit")}><CloneIcon /></button>}
            {copied === "commit" && <span role="status">{t("securityScanWorkspace.copied")}</span>}</div></div>
          {result?.sha256 && <div><span>{t("securityScanWorkspace.digest")}</span><div><code title={result.sha256}>{result.sha256.slice(0, 12)}…</code>
            <button type="button" className="sast-copy" aria-label={t("securityScanWorkspace.copyDigest")} onClick={() => void copy(result.sha256!, "digest")}><CloneIcon /></button>
            {copied === "digest" && <span role="status">{t("securityScanWorkspace.copied")}</span>}</div></div>}
        </div>
      </div>
      <div className="sast-overview-actions">
        <Button variant="primary" disabled={!enabled || !baseline || busy} loading={busy} onClick={() => void run()}>{t("securityScanWorkspace.run")}</Button>
        <Button variant="secondary" disabled={result?.status !== "scanned" || downloading} loading={downloading} onClick={() => void download()}>{t("securityScanWorkspace.download")}</Button>
      </div>
      <p className="sast-disclaimer" role="note">{t("securityScanWorkspace.disclaimer")}</p>
    </section>

    {error && <div className="sast-error" role="alert"><span>{error}</span>{result?.status === "scanned" && <span>{t("securityScanWorkspace.previousResultKept")}</span>}</div>}
    {enabled && result === null && error === null && <div className="sast-loading" role="status"><Spinner /><span>{t("securityScanWorkspace.loading")}</span></div>}

    {result?.status === "scanned" && <>
      <section className="sast-explorer-panel" aria-labelledby="sast-candidates-title">
        <header className="sast-section-heading"><div><span className="sast-eyebrow">{t("securityScanWorkspace.explorerEyebrow")}</span><h3 id="sast-candidates-title">{t("securityScanWorkspace.candidates")}</h3></div>
          <span className="sast-result-count">{t("securityScanWorkspace.resultCount", { visible: filtered.length, total: findings.length })}</span></header>
        {view === "list" ? <>
          <div className="sast-controls">
            <label className="sast-search">{t("securityScanWorkspace.searchLabel")}<input type="search" value={search} onChange={(event) => { setSearch(event.currentTarget.value); setPage(1) }} placeholder={t("securityScanWorkspace.searchPlaceholder")} /></label>
            <label>{t("securityScanWorkspace.severityFilter")}<select value={severity} onChange={(event) => { setSeverity(event.currentTarget.value); setPage(1) }}><option value="">{t("securityScanWorkspace.all")}</option>{severities.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>{t("securityScanWorkspace.ruleFilter")}<select value={rule} onChange={(event) => { setRule(event.currentTarget.value); setPage(1) }}><option value="">{t("securityScanWorkspace.all")}</option>{rules.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>{t("securityScanWorkspace.groupBy")}<select value={groupBy} onChange={(event) => { setGroupBy(event.currentTarget.value as GroupBy); setPage(1) }}><option value="rule">{t("securityScanWorkspace.groupRule")}</option><option value="file">{t("securityScanWorkspace.groupFile")}</option></select></label>
          </div>
          <div className="sast-list" ref={listRef}>
            {filtered.length === 0 ? <p className="sast-empty" role="status">{findings.length ? t("securityScanWorkspace.noMatches") : t("securityScanWorkspace.noFindings")}</p>
              : groups.map(([group, items]) => <section className="sast-group" key={group} aria-label={group}>
                <h4>{group}<span>{t("securityScanWorkspace.groupCandidateCount", { count: items.length })}</span></h4>
                <ul>{items.map(({ finding, index }) => {
                  const buttonId = `sast-candidate-${index}`
                  return <li key={`${index}-${finding.rule_id}`}><button id={buttonId} data-candidate-index={index} type="button" className="sast-candidate" onClick={selectCandidate}>
                    <span className="sast-candidate-main"><strong>{groupBy === "rule" ? finding.file_path : finding.rule_name}</strong>
                      {groupBy === "file" && <code>{finding.rule_id}</code>}</span>
                    <span className="sast-candidate-location">{t("securityScanWorkspace.line", { line: finding.line_number })}</span>
                    <Badge tone={severityTone(finding.severity)} compact>{finding.severity}</Badge><ArrowRightIcon />
                  </button></li>
                })}</ul>
              </section>)}
          </div>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} label={t("securityScanWorkspace.pagination")} />
        </> : <div className="sast-inspector">
          <button ref={inspectorBackRef} type="button" className="ui-button ui-button-secondary sast-back-button" onClick={goBack}>
            <ChevronLeftIcon />{t(view === "source" ? "securityScanWorkspace.backToDetail" : "securityScanWorkspace.backToCandidates")}
          </button>
          {selected && selectedEvidence && <>
            <header><div><span className="sast-eyebrow">{t("securityScanWorkspace.candidateDetail")}</span><h4>{selected.rule_id} · {selected.rule_name}</h4></div><Badge tone={severityTone(selected.severity)}>{selected.severity}</Badge></header>
            <dl className="sast-detail-grid"><div><dt>{t("securityScanWorkspace.category")}</dt><dd>{selected.category}</dd></div><div><dt>{t("securityScanWorkspace.owasp")}</dt><dd>{selected.owasp_category}</dd></div>
              <div className="sast-detail-path"><dt>{t("securityScanWorkspace.file")}</dt><dd><code>{selected.file_path}</code></dd></div><div><dt>{t("securityScanWorkspace.lineNumber")}</dt><dd>{selected.line_number}</dd></div></dl>
            <section className="sast-evidence"><h5>{t("securityScanWorkspace.evidence")}</h5><pre>{selected.snippet}</pre><p><span>{t("securityScanWorkspace.matchedText")}</span> <code>{selected.matched_text}</code></p></section>
            {view === "detail" ? <Button variant="primary" disabled={!scannedCommit} onClick={() => setView("source")}>{t("securityScanWorkspace.viewSource")}</Button>
              : <section className="sast-source" aria-label={t("securityScanWorkspace.sourceViewer")}><header><h5>{t("securityScanWorkspace.sourceViewer")}</h5><code>{selected.file_path}:{selected.line_number}</code></header>
                <AuditEvidenceCode evidence={selectedEvidence} projectId={projectId} auditId={auditId} recordedOnly auditedCommit={scannedCommit} /></section>}
          </>}
        </div>}
      </section>
      {!!result.limitations.length && <details className="sast-limitations"><summary><ShieldIcon /><span>{t("securityScanWorkspace.limitations")}</span><Badge tone="neutral" compact>{result.limitations.length}</Badge></summary>
        <ul>{result.limitations.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul></details>}
    </>}
    {result?.status === "not_run" && <div className="sast-empty-state" role="status">{t("securityScanWorkspace.notRunHelp")}</div>}
  </section>
}
