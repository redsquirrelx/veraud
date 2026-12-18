import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Badge, Button, Card, CodeIcon, CodeViewer, FilterTabs, ItemSelector, ListIcon, Pagination, ShieldIcon, Spinner } from "../../shared/ui-kit/index.ts"
import { CloneIcon } from "../../shared/ui-kit/icons.tsx"
import { listVerificationCommits, type VerificationCommitEntry } from "./qualityAuditApi.ts"
import type { SuiteAction, VerificationEntry, VerificationSuitePage } from "./qualityAuditApi.ts"
import { useAuditSourceFile } from "./useAuditSourceFile.ts"
import "./VerificationWorkspace.css"

type Outcome = "passed" | "violation" | "error" | "other"
function verificationOutcome(status: string): Outcome {
  if (status === "VERIFIED_FIXED") return "passed"
  if (status === "VIOLATION_PRESENT") return "violation"
  if (status === "EXECUTION_ERROR") return "error"
  return "other"
}

function CommitAncestorSelector(props: { projectId: number, auditId: number, baseline: string | null, disabled: boolean, selected: string | null, onSelect: (hash: string) => void }) {
  const { t } = useTranslation("projects")
  const [commits, setCommits] = useState<VerificationCommitEntry[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    listVerificationCommits(props.projectId, props.auditId, 30, 0).then((page) => {
      if (cancelled) return
      setCommits(page.commits)
      setOffset(page.commits.length)
      setHasMore(page.hasMore)
      setLoading(false)
    }, () => { if (!cancelled) { setFailed(true); setLoading(false) } })
    return () => { cancelled = true }
  }, [props.projectId, props.auditId])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const page = await listVerificationCommits(props.projectId, props.auditId, 30, offset)
      setCommits((current) => [...current, ...page.commits])
      setOffset(offset + page.commits.length)
      setHasMore(page.hasMore)
    } catch { setFailed(true) }
    finally { setLoadingMore(false) }
  }

  return <div className="verification-commit-selector">
    <ItemSelector
      label={t("verificationWorkspace.descendantsLabel")}
      placeholder={failed ? t("verificationWorkspace.commitLoadError") : t("verificationWorkspace.noRequestedCommit")}
      items={[...(props.baseline ? [{ id: props.baseline, label: props.baseline.slice(0, 10), detail: t("verificationWorkspace.useBaselineOption") }] : []),
        ...commits.filter((commit) => commit.commitHash.toLowerCase() !== props.baseline?.toLowerCase())
          .map((commit) => ({ id: commit.commitHash, label: commit.commitHash.slice(0, 10), detail: commit.subject }))]}
      selectedId={props.selected}
      onSelect={props.onSelect}
      hasMore={hasMore}
      loadingMore={loadingMore}
      onLoadMore={() => void loadMore()}
      emptyText={t("verificationWorkspace.noDescendants")}
      loadMoreText={t("verificationWorkspace.loadMoreCommits")}
      loading={loading}
      disabled={props.disabled}
      size="compact"
    />
    {failed && commits.length === 0 && <p role="alert" className="verification-muted">{t("verificationWorkspace.descendantsUnavailable")}</p>}
  </div>
}

export function SourcePreview({ projectId, auditId, commit, path }: { projectId: number, auditId: number, commit: string, path: string }) {
  const { t } = useTranslation("projects")
  const source = useAuditSourceFile(projectId, auditId, path, commit)
  return <div className="verification-source">
    <p>{t("verificationWorkspace.baselineSource")} · <code>{commit}</code></p>
    {source.loading ? <Spinner /> : source.file ? <CodeViewer code={source.file.content} language={path.split(".").pop()} />
      : <p>{t("verificationWorkspace.sourceUnavailable")}</p>}
  </div>
}

function VerificationRow({ entry, projectId, auditId, baseline }: { entry: VerificationEntry, projectId: number, auditId: number, baseline: string }) {
  const { t } = useTranslation("projects")
  const [source, setSource] = useState<string | null>(null)
  const outcome = verificationOutcome(entry.status)
  const paths = (entry.target_components ?? []).filter((path) => !/^(?:[a-z]:|[/\\])|(?:^|[/\\])\.\.(?:[/\\]|$)/i.test(path))
  return <details className="verification-row">
    <summary>
      <span className="verification-row-main"><code>{entry.verification_id}</code><span className="verification-description">{entry.covered_property}</span></span>
      <span className="verification-badges"><Badge tone={outcome === "passed" ? "success" : outcome === "violation" ? "danger" : "warning"}>
        {outcome === "other" ? entry.status : t(`verificationWorkspace.${outcome}`)}</Badge>
        {entry.generated_by && <Badge tone="info">{entry.generated_by === "llm" ? "LLM" : "Template"}</Badge>}
        {entry.group && <Badge tone="info">{entry.group}</Badge>}
      </span>
    </summary>
    <div className="verification-row-detail">
      <p>{entry.covered_property}</p>
      <dl><div><dt>{t("verificationWorkspace.rule")}</dt><dd>{entry.rule_id ?? t("verificationWorkspace.notReported")}</dd></div>
        <div><dt>{t("verificationWorkspace.result")}</dt><dd><code>{entry.status}</code></dd></div>
        <div><dt>{t("verificationWorkspace.strategy")}</dt><dd>{entry.strategy}</dd></div></dl>
      {entry.validated_red_green && <Badge tone="success">RED → GREEN</Badge>}
      {entry.summary && <details className="verification-message"><summary>{t("verificationWorkspace.fullMessage")}</summary><pre>{entry.summary}</pre></details>}
      {paths.length ? <div className="verification-files"><p>{t("verificationWorkspace.referencedFiles")}</p>
        {paths.map((path) => <Button key={path} variant="secondary" onClick={() => setSource(source === path ? null : path)}><CodeIcon /> {path}</Button>)}
        {source && <SourcePreview projectId={projectId} auditId={auditId} commit={baseline} path={source} />}
      </div> : <p className="verification-muted">{t("verificationWorkspace.noReferences")}</p>}
    </div>
  </details>
}

interface Props {
  projectId: number
  auditId: number
  baseline: string | null
  targetCommit: string
  onTargetChange: (commit: string) => void
  suiteScope: string
  onSuiteScopeChange: (scope: string) => void
  suite: VerificationSuitePage | null
  execution: VerificationSuitePage | null
  available: boolean
  enabled: boolean
  busy: boolean
  action: SuiteAction | null
  downloading?: boolean
  error: string | null
  execute: () => void
  download: () => void
}

export function VerificationWorkspace(props: Props) {
  const { t } = useTranslation("projects")
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [copied, setCopied] = useState(false)
  const pageSize = 50
  const targetValid = /^[a-f0-9]{40}$/i.test(props.targetCommit)
  const entries = props.execution?.verifications ?? []
  const counts = { all: entries.length, passed: 0, violation: 0, error: 0, other: 0 }
  for (const entry of entries) counts[verificationOutcome(entry.status)] += 1
  const filtered = entries.filter((entry) => filter === "all" || verificationOutcome(entry.status) === filter)
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)
  async function copyBaseline() {
    if (!props.baseline) return
    try {
      await navigator.clipboard.writeText(props.baseline)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch { /* Clipboard access is optional; the full hash remains available in the selector. */ }
  }
  return <div className="verification-workspace">
    <Card layout="stack" gap="md" align="stretch" className="verification-workspace-card">
      <header className="verification-heading"><ListIcon /><div><span className="verification-eyebrow">01 · {t("verificationWorkspace.levelSuite")}</span><h3>{t("verificationWorkspace.suiteTitle")}</h3><p>{t("verificationWorkspace.suiteDescription")}</p></div>
        <Badge tone={props.available ? "success" : "info"}>{props.available ? t("verificationWorkspace.available") : t("verificationWorkspace.noSuite")}</Badge></header>
      <dl className="verification-metadata"><div><dt>{t("verificationWorkspace.baseline")}</dt><dd><code title={props.baseline ?? undefined}>{props.baseline?.slice(0, 12) ?? t("verificationWorkspace.notReported")}</code>
        {props.baseline && <button type="button" className="verification-copy" aria-label={t("verificationWorkspace.copyBaseline")} onClick={() => void copyBaseline()}><CloneIcon /></button>}{copied && <span role="status" className="verification-copy-status">{t("verificationWorkspace.copied")}</span>}</dd></div>
        <div><dt>{t("verificationWorkspace.checks")}</dt><dd><strong>{props.suite ? props.suite.verifications.length : "—"}</strong></dd></div>
        {!!props.suite?.groups?.length && <div><dt>{t("verificationWorkspace.groups")}</dt><dd>{props.suite.groups.map((group) => `${group.name} (${group.count})`).join(", ")}</dd></div>}
        <div className="verification-download"><Button variant="secondary" disabled={!props.available || props.busy || props.downloading} loading={props.downloading} onClick={props.download}>{props.downloading ? t("verificationWorkspace.downloading") : <><CodeIcon />{t("verificationWorkspace.download")}</>}</Button></div></dl>
      <p className="verification-muted">{t("verificationWorkspace.suiteReuseNotice")}</p>
      {!!props.suite?.limitations.length && <details><summary>{t("verificationWorkspace.limitations")} ({props.suite.limitations.length})</summary><ul className="verification-limitations">{props.suite.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul></details>}
    </Card>

    <Card layout="stack" gap="md" align="stretch" className="verification-workspace-card">
      <header className="verification-heading"><ShieldIcon /><div><span className="verification-eyebrow">02 · {t("verificationWorkspace.levelRun")}</span><h3>{t("verificationWorkspace.runTitle")}</h3><p>{t("verificationWorkspace.runDescription")}</p></div></header>
      <div className="verification-commit-context">
        <div><span>{t("verificationWorkspace.baseline")}</span><code title={props.baseline ?? undefined}>{props.baseline?.slice(0, 12) ?? t("verificationWorkspace.notReported")}</code></div>
        <div><span>{t("verificationWorkspace.targetCommit")}</span><code title={props.targetCommit}>{props.targetCommit?.slice(0, 12) || t("verificationWorkspace.notReported")}</code></div>
      </div>
      <CommitAncestorSelector projectId={props.projectId} auditId={props.auditId} baseline={props.baseline} disabled={props.busy}
        selected={props.targetCommit.toLowerCase()} onSelect={props.onTargetChange} />
      <div className="verification-scope">
        <FilterTabs label={t("verificationWorkspace.scopeLabel")} value={props.suiteScope} onChange={props.onSuiteScopeChange}
          options={(props.suite?.groups?.length ? [{ id: "all", count: props.suite.verifications.length, label: t("verificationWorkspace.scopeAll") },
                                                ...props.suite.groups.map((group) => ({ id: group.name, count: group.count, label: group.name }))]
                    : [{ id: "all", count: props.suite?.verifications.length ?? 0, label: t("verificationWorkspace.scopeAll") }])} />
      </div>
      <p className="verification-muted">{t("verificationWorkspace.commitExecution")}</p>
      <div className="verification-run-footer">{props.error && <p role="alert">{props.error}</p>}
      {props.busy && props.action === "execute" && <p role="status" className="verification-muted"><Spinner /> {t("verificationWorkspace.running")}</p>}
      <div className="verification-actions"><Button variant="primary" disabled={!props.enabled || !props.available || props.busy || !targetValid} onClick={props.execute}>{props.busy && props.action === "execute" ? t("verificationWorkspace.running") : t("verificationWorkspace.execute")}</Button>
        {props.busy && <Spinner />}</div>
      </div>
    </Card>

    <Card layout="stack" gap="md" align="stretch" className="verification-workspace-card">
      <header className="verification-heading"><CodeIcon /><div><span className="verification-eyebrow">03 · {t("verificationWorkspace.levelResults")}</span><h3>{t("verificationWorkspace.resultsTitle")}</h3><p>{t("verificationWorkspace.passedExplanation")}</p></div>
        {props.execution && <Badge tone={props.execution.validation_status === "passed" || props.execution.validation_status === "complete" ? "success" : props.execution.validation_status === "failed" ? "danger" : "info"}>{props.execution.validation_status}</Badge>}</header>
      {!props.execution ? <p className="verification-empty">{t("verificationWorkspace.noRuns")}</p> : <>
        <div className="verification-actual-commit"><span>{t("verificationWorkspace.effectiveCommit")}</span><code title={props.execution.checkout_commit ?? props.execution.target_commit ?? undefined}>{(props.execution.checkout_commit ?? props.execution.target_commit)?.slice(0, 12) ?? t("verificationWorkspace.notReported")}</code></div>
        <div className="verification-metrics" aria-label={t("verificationWorkspace.resultsSummary")}>
          {(["all", "passed", "violation", "error", "other"] as const).map((id) => <div className={`verification-metric verification-metric-${id}`} key={id}><span>{t(`verificationWorkspace.${id}`)}</span><strong>{counts[id]}</strong></div>)}
        </div>
        <details className="verification-technical"><summary>{t("verificationWorkspace.technicalDetails")}</summary><dl>
          <div><dt>{t("verificationWorkspace.latestRun")}</dt><dd>{props.execution.run_id}</dd></div>
          {props.execution.attempt_id && <div><dt>{t("verificationWorkspace.attempt")}</dt><dd>{props.execution.attempt_id}</dd></div>}
          {props.execution.target_commit && <div><dt>{t("verificationWorkspace.targetCommit")}</dt><dd><code>{props.execution.target_commit}</code></dd></div>}
          {props.execution.suite_id && <div><dt>{t("verificationWorkspace.suiteTitle")}</dt><dd><code>{props.execution.suite_id}</code></dd></div>}
          {props.execution.suite_sha256 && <div><dt>SHA-256</dt><dd><code>{props.execution.suite_sha256}</code></dd></div>}
        </dl></details>
        <FilterTabs compact label={t("verificationWorkspace.filterLabel")} value={filter} onChange={(value) => { setFilter(value); setPage(1) }}
          options={(["all", "passed", "violation", "error", "other"] as const).map((id) => ({ id, count: counts[id], label: counts[id] ? t(`verificationWorkspace.${id}`) : `${t(`verificationWorkspace.${id}`)} (0)` }))} />
        <div className="verification-rows">{paged.map((entry) => <VerificationRow key={entry.verification_id} entry={entry} projectId={props.projectId} auditId={props.auditId} baseline={props.baseline ?? ""} />)}</div>
        <Pagination page={page} pageCount={pageCount} onChange={setPage} label={t("verificationWorkspace.resultsPages")} />
        {!filtered.length && <p className="verification-empty">{t("verificationWorkspace.noMatches")}</p>}
        {!!props.execution.limitations.length && <details><summary>{t("verificationWorkspace.limitations")} ({props.execution.limitations.length})</summary><ul className="verification-limitations">{props.execution.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul></details>}
      </>}
    </Card>
  </div>
}
