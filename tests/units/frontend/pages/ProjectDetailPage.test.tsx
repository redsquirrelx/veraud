import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom"
import { ProjectDetailPage } from "../../../../frontend/src/pages/project/ProjectDetailPage.tsx"
import { SettingsContext, type SettingsContextValue } from "../../../../frontend/src/app/settingsContext.tsx"
import { ToastProvider } from "../../../../frontend/src/app/toasts.tsx"
import { Dock } from "../../../../frontend/src/app/dock.tsx"
import { formatDate } from "../../../../frontend/src/shared/i18n/format.ts"
import { hiddenErrorMessage } from "../../../../frontend/src/infrastructure/http-client/publicErrors.ts"

vi.mock("../../../../frontend/src/shared/ui-kit/MermaidDiagram.tsx", () => ({
  MermaidDiagram: ({ chart, label }: { chart: string; label: string }) => (
    <div role="img" aria-label={label}>{chart}</div>
  ),
}))

const realFetch = globalThis.fetch
const realWebSocket = globalThis.WebSocket

class FakeSocket {
  addEventListener() {}
  close() {}
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  globalThis.fetch = realFetch
  globalThis.WebSocket = realWebSocket
})

const rows = [
  { id: 2, repositoryOwner: "acme", repositoryName: "Demo", cloneProtocol: "https", status: "READY", registeredAt: "2026-01-01", lastSyncedAt: "2026-01-02", branch: null, commitHash: null },
]

const gitBranches = { branches: ["main"], currentBranch: "main", detachedHash: null, taskId: 1 }
const gitCommits = {
  branch: "main",
  commits: [{ commitHash: "a".repeat(40), subject: "init" }],
  limit: 30,
  offset: 0,
  taskId: 2,
}

const gitTree = { files: ["src/index.ts", "README.md"], taskId: 6 }

function stubFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>, architectureContextAvailable = true) {
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
    const url = String(input)
    if (url.includes("/architecture-context?")) {
      const commitHash = new URL(url, "http://localhost").searchParams.get("commitHash")
      return new Response(JSON.stringify({ projectId: 2, commitHash, available: architectureContextAvailable,
        executionId: architectureContextAvailable ? 41 : null, executionStatus: architectureContextAvailable ? "partial" : null }), { status: 200 })
    }
    if (/\/audits\?limit=/.test(url)) {
      const response = await handler(url.split("?")[0], init)
      if (!response.ok) return response
      const rows = await response.json()
      const query = new URL(url, "http://localhost").searchParams
      const limit = Number(query.get("limit"))
      const offset = Number(query.get("offset"))
      return new Response(JSON.stringify({ items: rows.slice(offset, offset + limit), total: rows.length, limit, offset,
        hasRunning: rows.some((row: { executionStatus?: string }) => ["Waiting", "Running"].includes(row.executionStatus ?? "")) }), { status: 200 })
    }
    return handler(url, init)
  }) as typeof fetch
  globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket
}

function gitResponse(url: string, init?: RequestInit): Response | null {
  if (url.includes("/graph?") && init?.method !== "POST") return new Response("null", { status: 200 })
  if (url.includes("/graph/") && url.endsWith("/artifact")) {
    return new Response(JSON.stringify({ nodes: [] }), { status: 200 })
  }
  if (url.includes("/git/branches")) {
    return new Response(JSON.stringify(gitBranches), { status: 200 })
  }
  if (url.includes("/git/tree")) {
    return new Response(JSON.stringify(gitTree), { status: 200 })
  }
  if (url.includes("/git/log")) {
    return new Response(JSON.stringify(gitCommits), { status: 200 })
  }
  if (url.includes("/git/checkout-branch")) {
    return new Response(JSON.stringify({ branch: "main", taskId: 5 }), { status: 200 })
  }
  if (url.includes("/git/checkout")) {
    const body = init?.body === undefined ? {} : (JSON.parse(String(init.body)) as { commitHash?: string })
    return new Response(JSON.stringify({ commitHash: body.commitHash ?? "a".repeat(40), taskId: 3 }), { status: 200 })
  }
  if (url.includes("/git/rev-parse")) {
    return new Response(JSON.stringify({ branch: "main", commitHash: "a".repeat(40), taskId: 4 }), { status: 200 })
  }
  if (url.includes("/api/projects/") && url.endsWith("/file")) {
    const body = init?.body === undefined ? {} : (JSON.parse(String(init.body)) as { path?: string })
    return new Response(JSON.stringify({ path: body.path ?? "", content: `# ${body.path ?? ""}\n`, size: 10 }), { status: 200 })
  }
  return null
}

function stubProjects(options?: { treePending?: boolean, treeFiles?: string[], architectureContextAvailable?: boolean, graphAvailable?: boolean }) {
  let release = () => {}
  const seen: string[] = []
  stubFetch((url, init) => {
    if (url.endsWith("/audits")) return new Response("[]", { status: 200 })
    if (url.includes("/graph?") && options?.graphAvailable) return new Response(JSON.stringify({ taskId: 81, projectId: 2,
      branch: "main", commitHash: "a".repeat(40), status: "Succeded", phase: "completed", graphAvailable: true, error: null }), { status: 200 })
    if (url.includes("/api/tasks/active")) {
      return new Response(JSON.stringify([]), { status: 200 })
    }
    if (url.includes("/git/tree")) {
      seen.push(url)
      if (options?.treePending === true) {
        return new Promise<Response>((resolve) => {
          release = () => resolve(new Response(JSON.stringify({ files: options?.treeFiles ?? gitTree.files, taskId: 6 }), { status: 200 }))
        })
      }
    }
    return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
  }, options?.architectureContextAvailable ?? true)
  return { seen, release: () => release() }
}

function renderDetail(entry: string, settings?: Partial<SettingsContextValue>) {
  const page = (
    <MemoryRouter initialEntries={[entry]}>
      <ToastProvider>
        <Routes>
          <Route path="projects/:id" element={<Navigate to="overview" replace />} />
          <Route path="projects/:id/audits/:auditId" element={<ProjectDetailPage />} />
          <Route path="projects/:id/audits/:auditId/evidence/:invocationId" element={<ProjectDetailPage />} />
          <Route path="projects/:id/:section" element={<ProjectDetailPage />} />
        </Routes>
        <Dock />
      </ToastProvider>
    </MemoryRouter>
  )
  render(settings ? <SettingsContext.Provider value={{ openSettings: () => {}, ...settings }}>{page}</SettingsContext.Provider> : page)
}

describe("ProjectDetailPage", () => {
  it.each([false, true])("starts an audit on a detached commit with its reference branch (initial detached: %s)", async (initialDetached) => {
    const historical = "b".repeat(40)
    const requests: Array<Record<string, unknown>> = []
    stubFetch((url, init) => {
      if (url.includes("/git/branches")) return new Response(JSON.stringify({ ...gitBranches,
        currentBranch: initialDetached ? null : "main", detachedHash: initialDetached ? historical : null }), { status: 200 })
      if (url.includes("/git/log")) return new Response(JSON.stringify({ ...gitCommits,
        commits: [...gitCommits.commits, { commitHash: historical, subject: "historical audit target" }] }), { status: 200 })
      if (url.endsWith("/api/agent-settings")) return new Response(JSON.stringify([
        { agentType: "security", qualityAttributes: ["security"], workflowIds: ["quality-audit"],
          configured: true, configuration: null, availability: "available", requiresModel: true },
      ]), { status: 200 })
      if (url.endsWith("/audits")) {
        if (init?.method === "POST") requests.push(JSON.parse(String(init.body)))
        return new Response("[]", { status: 200 })
      }
      if (url.includes("/api/tasks/active") || url.includes("/api/audits/configuration/")) return new Response("[]", { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2/analysis")
    const start = await screen.findByRole("button", { name: "Start audit" })
    if (!initialDetached) {
      await waitFor(() => expect(screen.getByLabelText("Search items")).toHaveValue("aaaaaaa"))
      await userEvent.clear(screen.getByLabelText("Search items"))
      await userEvent.click(screen.getByRole("option", { name: /bbbbbbb/ }))
    }
    await screen.findByText(`(HEAD detached at ${historical}) - select a branch to re-attach`)
    await waitFor(() => expect(start).toBeEnabled())
    expect(start).not.toHaveAttribute("title", "Apply a branch and commit before starting an audit.")
    await userEvent.click(start)
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(requests[0]).toMatchObject({ branch: "main", commitHash: historical, attributes: ["security"] })
  })

  it("shows project insight links only when their data exists for the selected commit", async () => {
    stubProjects({ architectureContextAvailable: false })
    renderDetail("/projects/2/overview")

    expect(await screen.findByRole("heading", { name: "acme/Demo" })).toBeVisible()
    expect(await screen.findByRole("heading", { name: "Project insights" })).toBeVisible()
    expect(screen.getByText("Not analyzed yet — run Analyze to enable these sections.")).toBeVisible()
    expect(screen.getAllByText("Architecture Context").find((element) => element.classList.contains("project-insight-name"))?.closest(".project-insight")).toHaveAttribute("aria-disabled", "true")
    expect(screen.getAllByText("Structural Graph").find((element) => element.classList.contains("project-insight-name"))?.closest(".project-insight")).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("button", { name: "Structural graph" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Architecture Context" })).toBeDisabled()
  })

  it("enables only the structural graph tile when only the selected commit has a graph", async () => {
    stubProjects({ architectureContextAvailable: false, graphAvailable: true })
    renderDetail("/projects/2/overview")

    expect(await screen.findByRole("heading", { name: "acme/Demo" })).toBeVisible()
    expect(await screen.findByRole("heading", { name: "Project insights" })).toBeVisible()
    expect(await screen.findByRole("link", { name: /Structural Graph.*Explore modules/ })).toHaveAttribute("href", "/projects/2/graph")
    expect(screen.getAllByText("Architecture Context").find((element) => element.classList.contains("project-insight-name"))?.closest(".project-insight")).toHaveAttribute("aria-disabled", "true")
    expect(screen.queryByText("Not analyzed yet — run Analyze to enable these sections.")).toBeNull()
    expect(screen.getByRole("button", { name: "Architecture Context" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Structural graph" })).toBeEnabled()
  })

  it("shows an empty structural graph in its own section, separate from audit setup", async () => {
    stubProjects()
    renderDetail("/projects/2/graph")

    const graph = await screen.findByRole("region", { name: "Structural graph" })
    expect(within(graph).getByRole("heading", { name: "Structural graph" })).toBeVisible()
    expect(within(graph).getByText("Analyze the project to load the structural graph for the selected branch and commit.")).toBeVisible()
    await waitFor(() => expect(within(graph).getByText("main")).toBeVisible())
    expect(await within(graph).findByText("aaaaaaa")).toHaveAttribute("title", "a".repeat(40))
    expect(within(graph).queryByRole("img")).toBeNull()
    expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("button", { name: "Structural graph" })).not.toHaveAttribute("aria-current")
    expect(screen.queryByRole("heading", { name: "Quality audit" })).toBeNull()
    expect(within(screen.getByLabelText("Project context")).getByRole("tab", { name: "Git" })).toBeVisible()

    for (const section of ["Analysis", "Audits", "Overview", "Files"]) {
      await userEvent.click(screen.getByRole("button", { name: section }))
      expect(screen.queryByRole("region", { name: "Structural graph" })).toBeNull()
    }
    expect(screen.getByRole("button", { name: "Structural graph" })).toBeDisabled()
  })

  it("renders historical evidence and findings inside project details without reading the working copy", async () => {
    const auditRequests: string[] = []
    const fileRequests: string[] = []
    const historicalRequests: string[] = []
    stubFetch((url, init) => {
      if (url.includes("/audits") && !url.endsWith("/file")) auditRequests.push(url)
      if (url.endsWith("/audits/41/file")) {
        historicalRequests.push(String(init?.body))
        return new Response(JSON.stringify({ path: "src/service.ts", content: "// audited complete source\nexport const value = 1", size: 55, commitHash: "audited-commit" }), { status: 200 })
      }
      if (url.endsWith("/api/projects/2/file")) fileRequests.push(String(init?.body))
      if (url.endsWith("/audits/41")) return new Response(JSON.stringify({ id: 41, branch: "main", commitHash: "audited-commit", executionStatus: "Completed", reportAvailable: true }), { status: 200 })
      if (url.endsWith("/report/sections/quality_results")) return new Response(JSON.stringify({ section: "quality_results", data: {
        findings: [{ id: "F-1", title: "Recorded responsibility finding", description: "Historical finding details", evidence_ids: ["E-1"] }],
      } }), { status: 200 })
      if (url.endsWith("/report/sections/annexes_and_traceability")) return new Response(JSON.stringify({ section: "annexes_and_traceability", data: {
        executions: [{ invocation_id: "investigator-1", agent_id: "responsibility" }],
        evidence_inventory: [{ id: "E-1", source: "src/service.ts", content: "Existing evidence content", commit: "audited-commit",
          provenance: { invocation_id: "investigator-1", agent_id: "responsibility" } }],
      } }), { status: 200 })
      if (url.includes("/api/tasks/active") || url.includes("/api/agent-settings")) return new Response("[]", { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2/audits/41/evidence/investigator-1?agent=responsibility&name=Responsibility")
    expect(await screen.findByRole("heading", { name: "Agent evidence" })).toBeVisible()
    expect(screen.getByRole("heading", { name: "acme/Demo" })).toBeVisible()
    expect(within(screen.getByLabelText("Project context")).queryByRole("tablist")).toBeNull()
    expect(screen.getByRole("button", { name: "Sync" })).toBeVisible()
    expect(await screen.findByText("Responsibility")).toBeVisible()
    expect(screen.getAllByText("investigator-1").length).toBeGreaterThan(0)
    expect(screen.getByRole("button", { name: "Audits" })).toHaveAttribute("aria-current", "page")
    await waitFor(() => expect(screen.getByRole("region", { name: "Read-only code viewer" })).toHaveTextContent("audited complete source"))
    expect(auditRequests).toHaveLength(3)
    expect(auditRequests[0]).toMatch(/\/audits\/41$/)
    expect(auditRequests).toEqual(expect.arrayContaining([expect.stringMatching(/\/report\/sections\/annexes_and_traceability$/), expect.stringMatching(/\/report\/sections\/quality_results$/)]))
    expect(fileRequests).toEqual([])
    expect(historicalRequests).toEqual([JSON.stringify({ path: "src/service.ts" })])
    expect(screen.queryByRole("button", { name: "Use recorded evidence" })).toBeNull()
    expect(screen.getByText("Audited branch")).toBeVisible()
    expect(screen.getByText("Audited commit")).toBeVisible()
    await userEvent.click(await screen.findByRole("button", { name: "F-1 — Recorded responsibility finding" }))
    expect(await screen.findByRole("dialog", { name: "Recorded responsibility finding" })).toHaveTextContent("Historical finding details")
    expect(fileRequests).toEqual([])
  }, 15000)

  it("embeds configured executed-agent evidence in the audit results tab while keeping the project context", async () => {
    const commit = "a".repeat(40)
    const reads: string[] = []
    stubFetch((url, init) => {
      if (url.endsWith("/audits/41")) return new Response(JSON.stringify({ id: 41, branch: "main", commitHash: commit,
        executionStatus: "Completed", reportAvailable: true, configurationAvailable: true }), { status: 200 })
      if (url.endsWith("/audits/41/configuration")) return new Response(JSON.stringify({ configuration: {
        version: 1, branch: "main", commitHash: commit, attributes: ["maintainability"], scopes: [{ id: "maintainability",
          requiredAgents: [{ id: "responsibility", name: "Saved responsibility investigator" }], subcharacteristics: [], techniques: [], investigators: [] }],
      }, invocations: [{ id: "inv-1", agentId: "responsibility", status: "completed" }] }), { status: 200 })
      if (url.endsWith("/report/sections/annexes_and_traceability")) return new Response(JSON.stringify({ section: "annexes_and_traceability", data: {
        executions: [{ invocation_id: "inv-1", agent_id: "responsibility" }], evidence_inventory: [{ id: "E-embedded", kind: "source", source: "Demo/src/example.ts",
          commit, start_line: 1, end_line: 1, provenance: { invocation_id: "inv-1", agent_id: "responsibility" } }],
      } }), { status: 200 })
      if (url.endsWith("/report/sections/quality_results")) return new Response(JSON.stringify({ section: "quality_results", data: { findings: [
        { id: "F-navigation", title: "Evidence navigation finding", evidence_ids: ["E-embedded"] },
      ] } }), { status: 200 })
      if (url.endsWith("/report/sections/executive_summary")) return new Response(JSON.stringify({ section: "executive_summary", data: {} }), { status: 200 })
      if (url.endsWith("/audits/41/file")) {
        reads.push(String(init?.body))
        return new Response(JSON.stringify({ path: "src/example.ts", content: "export const audited = true", size: 27, commitHash: commit }), { status: 200 })
      }
      if (url.includes("/api/tasks/active") || url.includes("/api/agent-settings")) return new Response("[]", { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2/audits/41")
    expect(await screen.findByRole("heading", { name: "Audit report · #41" })).toBeVisible()
    expect(screen.queryByRole("region", { name: "Structural graph" })).toBeNull()
    expect(within(screen.getByLabelText("Project context")).queryByRole("tablist")).toBeNull()
    expect(screen.getByRole("button", { name: "Sync" })).toBeVisible()
    await userEvent.click(screen.getByRole("tab", { name: "Evidence" }))
    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Executed agent" }), "responsibility")
    expect(await screen.findByText("E-embedded")).toBeVisible()
    await waitFor(() => expect(screen.getByRole("region", { name: "Read-only code viewer" })).toHaveTextContent("export const audited = true"))
    expect(screen.getByRole("tab", { name: "Evidence" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("button", { name: "Audits" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("heading", { name: "acme/Demo" })).toBeVisible()
    expect(reads).toEqual([JSON.stringify({ path: "src/example.ts" })])
    await userEvent.click(screen.getByRole("tab", { name: "Findings" }))
    await userEvent.click(await screen.findByRole("button", { name: "Evidence navigation finding" }))
    await userEvent.click(screen.getByRole("link", { name: "View evidence E-embedded" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(screen.getByRole("tab", { name: "Evidence" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("button", { name: /^E-embedded/ })).toHaveAttribute("aria-pressed", "true")
    expect(reads).toHaveLength(1)
  })

  it("keeps the contextual header and version selection mounted across project sections", async () => {
    stubProjects()
    renderDetail("/projects/2")
    await screen.findByRole("heading", { name: "acme/Demo" })
    const header = screen.getByLabelText("Project context")
    const controls = within(header)
    expect(controls.getByText("READY")).toBeDefined()
    expect(controls.getByText("HTTPS")).toBeDefined()
    await waitFor(() => expect(controls.getByRole("button", { name: "Analyze" })).toBeEnabled())
    const branch = controls.getByRole("button", { name: "main" })
    for (const section of ["Architecture Context", "Structural graph", "Audits", "Files", "Overview"]) {
      await userEvent.click(screen.getByRole("button", { name: section }))
      expect(screen.getByLabelText("Project context")).toBe(header)
      expect(controls.getByRole("tab", { name: "Git" })).toBeVisible()
      expect(controls.getByRole("tab", { name: /^Analyzed/ })).toBeVisible()
      expect(controls.getByRole("button", { name: "main" })).toBe(branch)
      expect(controls.getByRole("button", { name: "Analyze" })).toBeEnabled()
      expect(controls.getByRole("button", { name: "Sync" })).toBeEnabled()
      if (section === "Overview") {
        expect(screen.getByRole("region", { name: "Project overview" })).toBeDefined()
        expect(screen.getByRole("link", { name: "Open on GitHub" })).toBeDefined()
      } else {
        expect(screen.queryByRole("region", { name: "Project overview" })).toBeNull()
        expect(screen.queryByRole("link", { name: "Open on GitHub" })).toBeNull()
        expect(screen.queryByText(/Last synced/)).toBeNull()
      }
    }
  })

  it("keeps distinct section icons and named destinations when the sidebar is collapsed", async () => {
    stubProjects()
    renderDetail("/projects/2")
    await screen.findByRole("heading", { name: "acme/Demo" })

    const navigation = screen.getByRole("button", { name: "Overview" }).closest("nav")!
    const sections = within(navigation).getAllByRole("button")
    expect(sections).toHaveLength(7)
    const icons = sections.map((button) => {
      const icon = button.querySelector("svg")!
      expect(icon).toHaveAttribute("aria-hidden", "true")
      expect(icon).toHaveAttribute("width", "16")
      expect(icon).toHaveAttribute("height", "16")
      return icon.innerHTML
    })
    expect(new Set(icons).size).toBe(sections.length)
    for (const name of ["Home", "Settings", "Veraud"]) {
      const globalIcon = screen.getByRole(name === "Settings" ? "button" : "link", { name }).querySelector("svg")!
      expect(icons).not.toContain(globalIcon.innerHTML)
    }

    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }))
    within(navigation).getAllByRole("button").forEach((button, index) => {
      expect(button.querySelector("svg")).toBeVisible()
      expect(button.querySelector("svg")!.innerHTML).toBe(icons[index])
      expect(button.getAttribute("aria-label")).toBeTruthy()
      expect(button).not.toHaveAttribute("title")
    })
    for (const button of within(navigation).getAllByRole("button")) {
      await userEvent.hover(button)
      expect(screen.getByRole("tooltip")).toHaveTextContent(button.getAttribute("aria-label")!)
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
      await userEvent.unhover(button)
    }
  })

  it("shows the project header with sidebar", async () => {
    stubProjects()
    renderDetail("/projects/2")

    expect(await screen.findByText("acme/Demo")).toBeDefined()
    expect(screen.getByText("READY")).toBeDefined()
    expect(screen.getByText("HTTPS")).toBeDefined()
    expect(screen.getByText("Project")).toBeDefined()
    expect(screen.getByText(`Last synced ${formatDate("2026-01-02")}`)).toBeDefined()
    expect(screen.getByRole("button", { name: "Sync" })).toBeDefined()

    const link = screen.getByRole("link", { name: "Open on GitHub" })
    expect(link.getAttribute("href")).toBe("https://github.com/acme/Demo")
    expect(link.getAttribute("target")).toBe("_blank")
    expect(link.getAttribute("rel")).toContain("noreferrer")
    expect(link).toHaveClass("ui-button", "ui-button-secondary")
  })

  it("shows SSH for a repository registered over SSH", async () => {
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify([{ ...rows[0], cloneProtocol: "ssh" }]), { status: 200 })
    })
    renderDetail("/projects/2")

    expect(await screen.findByText("SSH")).toBeDefined()
    expect(screen.queryByText("HTTPS")).toBeNull()
  })

  it("shows not found for unknown projects", async () => {
    stubProjects()
    renderDetail("/projects/99")

    expect(await screen.findByText("Project not found")).toBeDefined()
  })

  it("syncs on demand and refreshes the header", async () => {
    let branchCalls = 0
    stubFetch((url, init) => {
      if (url.includes("/sync")) {
        return new Response(
          JSON.stringify({ ...rows[0], status: "READY", lastSyncedAt: "2026-02-02" }),
          { status: 200 }
        )
      }
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/git/branches")) {
        branchCalls += 1
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    const callsBefore = branchCalls
    await userEvent.click(screen.getByRole("button", { name: "Sync" }))

    expect(await screen.findByText(`Last synced ${formatDate("2026-02-02")}`)).toBeDefined()
    expect(await screen.findByText("Project acme/Demo synced")).toBeDefined()
    expect(branchCalls).toBeGreaterThan(callsBefore)
  })

  it("shows the sync error and re-enables the button", async () => {
    stubFetch((url, init) => {
      if (url.includes("/sync")) {
        return new Response(JSON.stringify({ message: "Could not sync" }), { status: 422 })
      }
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Sync" }))

    expect(await screen.findByRole("alert")).toBeDefined()
    expect(screen.getByText("Could not sync")).toBeDefined()
    expect(screen.getByRole("button", { name: "Sync" }).hasAttribute("disabled")).toBe(false)
  })

  it("shows running sync tasks in the menu", async () => {
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([
          { id: 5, projectId: 2, repositoryOwner: "acme", repositoryName: "Demo", description: "pulling acme/Demo", status: "Running", exitCode: null },
        ]), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    expect(await screen.findByText("pulling acme/Demo")).toBeDefined()
  })

  it("shows a loading state and then the project files in the files section", async () => {
    const stub = stubProjects({ treePending: true })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Files" }))

    expect(await screen.findByText("Loading project files")).toBeDefined()

    stub.release()

    expect(await screen.findByText("src")).toBeDefined()
    expect(screen.getByText("README.md")).toBeDefined()
    expect(screen.queryByText("index.ts")).toBeNull()
    expect(stub.seen.length).toBe(1)

    const rowsInTree = screen.getByRole("tree").querySelectorAll("li")
    await userEvent.click(rowsInTree[1]?.querySelector("button") as HTMLElement)

    expect(await screen.findByText("index.ts")).toBeDefined()
  })

  it("previews a file right of the directories when selected", async () => {
    stubProjects()
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Files" }))
    await screen.findByText("README.md")

    expect(screen.getByText("Select a file to preview")).toBeDefined()

    const fileButtons = Array.from(screen.getByRole("tree").querySelectorAll("li button"))
    const readme = fileButtons.find((button) => button.textContent?.includes("README.md"))
    if (readme === undefined) {
      throw new Error("README.md row not found")
    }
    await userEvent.click(readme)

    expect(await screen.findByText("# README.md")).toBeDefined()
    expect(screen.queryByText("Select a file to preview")).toBeNull()

    const split = document.querySelector(".ui-split")
    expect(split).not.toBeNull()
    const panes = split?.querySelectorAll(":scope > .ui-split-pane") ?? []
    expect(panes.length).toBe(2)
    expect(panes[0]?.querySelector(".directory-tree")).not.toBeNull()
    expect(panes[1]?.querySelector(".ui-code-viewer")).not.toBeNull()
    expect(document.querySelectorAll(".files-layout").length).toBe(0)
  })

  it("clears the file preview when the version changes", async () => {
    stubProjects()
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Files" }))
    await screen.findByText("README.md")

    const fileButtons = Array.from(screen.getByRole("tree").querySelectorAll("li button"))
    const readme = fileButtons.find((button) => button.textContent?.includes("README.md"))
    if (readme === undefined) {
      throw new Error("README.md row not found")
    }
    await userEvent.click(readme)
    expect(await screen.findByText("# README.md")).toBeDefined()

    await userEvent.clear(screen.getByLabelText("Search items"))
    await userEvent.type(screen.getByLabelText("Search items"), `${"b".repeat(40)}{enter}`)

    expect(await screen.findByText("Version main at bbbbbbb applied")).toBeDefined()
    expect(screen.getByText("Select a file to preview")).toBeDefined()
    expect(screen.queryByText("# README.md")).toBeNull()
  })

  it("clears the file preview after a sync", async () => {
    let treeCalls = 0
    stubFetch((url, init) => {
      if (url.includes("/sync")) {
        return new Response(JSON.stringify({ ...rows[0], status: "READY", lastSyncedAt: "2026-03-03" }), { status: 200 })
      }
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/git/tree")) {
        treeCalls += 1
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Files" }))
    await screen.findByText("README.md")

    const fileButtons = Array.from(screen.getByRole("tree").querySelectorAll("li button"))
    const readme = fileButtons.find((button) => button.textContent?.includes("README.md"))
    if (readme === undefined) {
      throw new Error("README.md row not found")
    }
    await userEvent.click(readme)
    expect(await screen.findByText("# README.md")).toBeDefined()

    await userEvent.click(screen.getByRole("button", { name: "Sync" }))

    expect(await screen.findByText("Select a file to preview")).toBeDefined()
    expect(screen.queryByText("# README.md")).toBeNull()
    expect(treeCalls).toBeGreaterThan(0)
  })

  it("refreshes the files after a sync", async () => {
    let treeCalls = 0
    stubFetch((url) => {
      if (url.includes("/sync")) {
        return new Response(JSON.stringify({ ...rows[0], status: "READY", lastSyncedAt: "2026-03-03" }), { status: 200 })
      }
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/git/tree")) {
        treeCalls += 1
      }
      return gitResponse(url) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Files" }))
    await screen.findByText("README.md")

    const before = treeCalls
    await userEvent.click(screen.getByRole("button", { name: "Sync" }))

    await waitFor(() => expect(treeCalls).toBeGreaterThan(before))
  })

  it("places audit setup in Analysis and keeps Audits for history", async () => {
    stubProjects()
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    expect(await screen.findByRole("heading", { name: "Quality audit" })).toBeDefined()
    // No executable agent is configured by this fixture; defaults must not
    // silently select an unavailable audit scope.
    expect(screen.getByRole("region", { name: "Maintainability" })).toHaveTextContent("Disabled")
    expect(screen.queryByRole("checkbox", { name: "Maintainability" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Configure audit" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Start audit" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Project audits" })).not.toBeInTheDocument()
    expect(screen.queryByRole("tree")).toBeNull()

    await userEvent.click(screen.getByRole("button", { name: "Configure audit" }))
    await userEvent.click(screen.getByRole("checkbox", { name: "Enable Maintainability" }))
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(screen.getByRole("button", { name: "Audits" }))
    expect(await screen.findByRole("heading", { name: "Project audits" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Start audit" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Configure audit" })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))
    expect(screen.getByRole("region", { name: "Maintainability" })).toHaveTextContent("Enabled")
  })

  it("starts the extensible pipeline from the header and waits for its graph step without invoking auditors", async () => {
    const executions: string[] = []
    const extractions: unknown[] = []
    const graph = { taskId: 81, projectId: 2, branch: "main", commitHash: "a".repeat(40), status: "Running", phase: "extracting", graphAvailable: false, error: null }
    stubFetch((url, init) => {
      if (url.endsWith("/api/agent-executions/architecture-context/preflight")) return new Response(JSON.stringify({ token: "p".repeat(43) }), { status: 200 })
      if (url.endsWith("/graph") && init?.method === "POST") {
        extractions.push(JSON.parse(String(init.body)))
        return new Response(JSON.stringify(graph), { status: 202 })
      }
      if (url.includes("/graph?")) return new Response(JSON.stringify(extractions.length ? graph : null), { status: 200 })
      if (init?.method === "POST" && (url.includes("/audits") || url.includes("/agent-executions"))
        && !url.endsWith("/architecture-context/preflight")) executions.push(url)
      if (url.includes("/api/tasks/active") || url.includes("/api/agent-settings") || url.endsWith("/api/projects/2/audits")) {
        return new Response("[]", { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")
    const analyze = await screen.findByRole("button", { name: "Analyze" })
    expect(analyze).not.toHaveAttribute("aria-haspopup")
    await waitFor(() => expect(analyze).toBeEnabled())
    await userEvent.click(analyze)
    const initialPipelineMessages = await screen.findAllByText(/Project analysis pipeline: Running/)
    expect(initialPipelineMessages.some((message) => message.textContent?.includes("Step 1 of 3: Verify Architecture Context model and credential"))).toBe(true)
    expect(screen.queryByRole("heading", { name: "Quality audit" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("button", { name: "Structural graph" })).not.toHaveAttribute("aria-current")
    expect(screen.getByRole("button", { name: /Analyz/ })).toBeDisabled()
    const pipelineMessages = await screen.findAllByText(/Project analysis pipeline: Running/)
    const pipelineMessage = pipelineMessages.find((message) => message.textContent?.includes("Step 2 of 3: Generate structural graph"))!
    const pipelineToast = pipelineMessage.closest(".ui-toast")
    expect(pipelineToast).toHaveAttribute("role", "status")
    expect(pipelineToast).toHaveTextContent("Step 2 of 3: Generate structural graph")
    expect(screen.queryByText("Project analysis pipeline: Running", { selector: ":not(.ui-toast *)" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Sync" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "main" })).toBeDisabled()
    expect(screen.getByRole("textbox", { name: "Search items" })).toBeDisabled()
    expect(screen.getByRole("tab", { name: /Analyzed/ })).toBeDisabled()
    expect(extractions).toEqual([{ branch: "main", commitHash: "a".repeat(40) }])
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    expect(executions).toEqual([])
  })

  it("explains missing context model settings before starting graph extraction", async () => {
    const posted: string[] = []
    stubFetch((url, init) => {
      if (init?.method === "POST") posted.push(url)
      if (url.endsWith("/api/agent-executions/architecture-context/preflight")) return new Response(JSON.stringify({ error: "Configuration rejected",
        agents: [{ agentType: "architecture_context", reason: "Model and credential required" }],
      }), { status: 422 })
      if (url.endsWith("/api/agent-executions/direct")) throw new Error("Direct execution must not start after failed preflight")
      if (url.includes("/graph?")) return new Response(JSON.stringify({ taskId: 81, projectId: 2, branch: "main",
        commitHash: "a".repeat(40), status: "Succeded", phase: "completed", graphAvailable: true, error: null,
      }), { status: 200 })
      if (url.includes("/api/tasks/active")) return new Response("[]", { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    const openSettings = vi.fn()
    renderDetail("/projects/2/graph", { openSettings })
    const button = await screen.findByRole("button", { name: "Analyze" })
    await waitFor(() => expect(button).toBeEnabled())
    await userEvent.click(button)
    const errorMessage = await screen.findByText(/Analysis did not start: Architecture Context has no valid model and credential/)
    const errorToast = errorMessage.closest(".ui-toast")
    expect(errorToast).toHaveAttribute("role", "alert")
    expect(errorToast).toHaveTextContent(/Analysis did not start: Architecture Context has no valid model and credential/)
    expect(errorToast).toHaveTextContent("Step 1 of 3: Verify Architecture Context model and credential")
    expect(posted.some((url) => url.endsWith("/graph"))).toBe(false)
    expect(posted.filter((url) => url.endsWith("/api/agent-executions/direct"))).toHaveLength(0)
    expect(posted.filter((url) => url.endsWith("/architecture-context/preflight"))).toHaveLength(1)
  })

  it("reuses saved graphs, regenerates explicitly, retries descriptive failures and confirms completion once", async () => {
    const posts: unknown[] = []
    const contexts: unknown[] = []
    const sockets: EventTarget[] = []
    class TaskSocket extends EventTarget {
      constructor() { super(); sockets.push(this) }
      close() {}
    }
    let graph = { taskId: 81, projectId: 2, branch: "main", commitHash: "a".repeat(40), status: "Succeded", phase: "completed", graphAvailable: true, previousGraphTaskId: null as number | null, error: null as string | null }
    stubFetch((url, init) => {
      if (url.endsWith("/api/agent-executions/architecture-context/preflight")) return new Response(JSON.stringify({ token: "p".repeat(43) }), { status: 200 })
      if (url.endsWith("/api/agent-executions/direct")) {
        contexts.push(JSON.parse(String(init?.body)))
        return new Response(JSON.stringify({
        id: 123, evaluationId: 10, agentType: "architecture_context", status: "Completed",
        result: JSON.stringify({ schema_version: "1", execution_status: "partial", document_index: { commit: "a".repeat(40) } }),
        }), { status: 201 })
      }
      if (url.includes("/graph?")) return new Response(JSON.stringify(graph), { status: 200 })
      if (url.endsWith("/graph") && init?.method === "POST") {
        posts.push(JSON.parse(String(init.body)))
        graph = { ...graph, taskId: 81 + posts.length, status: "Running", phase: "extracting", graphAvailable: false, error: null }
        return new Response(JSON.stringify(graph), { status: 202 })
      }
      if (url.includes("/api/tasks/active")) return new Response("[]", { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    globalThis.WebSocket = TaskSocket as unknown as typeof WebSocket
    async function notify() {
      await act(async () => {
        for (const socket of sockets) socket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "task.updated",
          task: { id: graph.taskId, projectId: 2, kind: "graph.extract", status: graph.status, command: null, description: "Graphify", exitCode: null } }) }))
      })
    }
    renderDetail("/projects/2/graph")
    expect(await screen.findByRole("button", { name: "Regenerate graph" }, { timeout: 3000 })).toBeEnabled()
    expect(await screen.findByRole("img", { name: "Structural graph for commit aaaaaaa" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Download graph" })).toHaveAttribute("href", expect.stringContaining("/graph/81/artifact"))
    const success = "The graph for aaaaaaa was generated and saved successfully."
    expect(screen.queryByText(success)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Analyze" }))
    const completionMessage = await screen.findByText(/Project analysis pipeline: Completed/)
    const completionToast = completionMessage.closest(".ui-toast")
    expect(completionToast).toHaveAttribute("role", "status")
    expect(completionToast).toHaveTextContent("Step 3 of 3: Extract architecture context")
    expect(completionToast).toHaveTextContent(/Architecture context saved for this version with partial documentary coverage/)
    expect(screen.queryByText("Project analysis pipeline: Completed", { selector: ":not(.ui-toast *)" })).not.toBeInTheDocument()
    expect(contexts).toEqual([{ agentType: "architecture_context", project: { projectId: 2, branch: "main", commitHash: "a".repeat(40) }, preflightToken: "p".repeat(43) }])
    expect(posts).toEqual([])
    await userEvent.click(screen.getByRole("button", { name: "Regenerate graph" }))
    expect(await screen.findByText("Extracting graph with Graphify")).toBeVisible()
    expect(posts).toEqual([{ branch: "main", commitHash: "a".repeat(40), regenerate: true }])
    graph = { ...graph, status: "Failed", phase: "failed", error: "timeout", previousGraphTaskId: 81 }
    await notify()
    expect(await screen.findByRole("alert")).toHaveTextContent("Graph extraction exceeded its time limit")
    expect(screen.getByRole("link", { name: "Download graph" })).toHaveAttribute("href", expect.stringContaining("/graph/81/artifact"))
    await userEvent.click(screen.getByRole("button", { name: "Retry" }))
    expect(await screen.findByText("Extracting graph with Graphify")).toBeVisible()
    expect(posts).toHaveLength(2)
    graph = { ...graph, status: "Succeded", phase: "completed", graphAvailable: true, error: null }
    await notify()
    expect(await screen.findByText(success)).toBeVisible()
    expect(screen.getByRole("link", { name: "Download graph" })).toHaveAttribute("href", expect.stringContaining("/graph/83/artifact"))
    await notify()
    expect(screen.getAllByText(success)).toHaveLength(1)
  })

  it.each(["Succeded", "Failed"])("locks revision controls and audit start for project graph tasks until %s", async (terminalStatus) => {
    const sockets: EventTarget[] = []
    const dispatched: string[] = []
    class TaskSocket extends EventTarget {
      constructor() { super(); sockets.push(this) }
      close() {}
    }
    stubFetch((url, init) => {
      if (url.endsWith("/api/agent-settings")) return new Response(JSON.stringify([{ agentType: "security", qualityAttributes: ["security"], workflowIds: [],
        configured: true, configuration: null, availability: "available", requiresModel: true }]), { status: 200 })
      if (url.includes("/api/audit-settings/")) return new Response(JSON.stringify({ schema: { type: "object", properties: {} }, values: {} }), { status: 200 })
      if (url.includes("/api/tasks/active") || url.endsWith("/audits")) {
        if (init?.method === "POST") dispatched.push(url)
        return new Response("[]", { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    globalThis.WebSocket = TaskSocket as unknown as typeof WebSocket
    async function notify(status: string, projectId = 2) {
      await act(async () => {
        for (const socket of sockets) socket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "task.updated",
          task: { id: projectId * 100, projectId, kind: "graph.extract", status, command: null, description: "Graphify", exitCode: null } }) }))
      })
    }
    renderDetail("/projects/2/analysis")
    const audit = await screen.findByRole("button", { name: "Start audit" })
    await waitFor(() => expect(audit).toBeEnabled())
    await notify("Running", 3)
    expect(audit).toBeEnabled()
    await notify("Queued")
    expect(audit).toBeDisabled()
    expect(screen.getByRole("button", { name: "Sync" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "main" })).toBeDisabled()
    expect(screen.getByRole("textbox", { name: "Search items" })).toBeDisabled()
    expect(screen.getByRole("tab", { name: /Analyzed/ })).toBeDisabled()
    await userEvent.click(audit)
    expect(dispatched).toEqual([])
    await notify("Running")
    expect(audit).toBeDisabled()
    await notify(terminalStatus)
    await waitFor(() => expect(audit).toBeEnabled())
    expect(screen.getByRole("button", { name: "Sync" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "main" })).toBeEnabled()
    expect(screen.getByRole("textbox", { name: "Search items" })).toBeEnabled()
    expect(screen.getByRole("tab", { name: /Analyzed/ })).toBeEnabled()
  })

  it.each([false, true])("opens dedicated audit results and keeps the Audits sidebar selected (direct: %s)", async (direct) => {
    const audit = { id: 8, evaluationId: 4, runId: "original-run", branch: "report-branch", commitHash: "b".repeat(40), attributes: ["maintainability"],
      executionStatus: "Completed", auditStatus: "partial", error: null, createdAt: "2026-10-17T10:00:00Z", finishedAt: null, reportAvailable: true }
    const requested: string[] = []
    stubFetch((url, init) => {
      requested.push(url)
      if (url.includes("/api/tasks/active") || url.includes("/api/agent-settings")) return new Response("[]", { status: 200 })
      if (url.endsWith("/api/projects/2/audits")) return new Response(JSON.stringify([audit]), { status: 200 })
      if (url.endsWith("/api/projects/2/audits/8")) return new Response(JSON.stringify(audit), { status: 200 })
      if (url.endsWith("/api/projects/2/audits/8/report/sections/executive_summary")) return new Response(JSON.stringify({
        section: "executive_summary", data: { conclusion: "Saved audit result" },
      }), { status: 200 })
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail(direct ? "/projects/2/audits/8" : "/projects/2/audits")
    if (!direct) await userEvent.click(await screen.findByRole("link", { name: "View details" }))
    expect(await screen.findByRole("heading", { name: "Audit results · #8" })).toBeInTheDocument()
    expect(await screen.findByText("Saved audit result")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Audits" })).toHaveAttribute("aria-current", "page")
    expect(screen.queryByRole("heading", { name: "Project audits" })).not.toBeInTheDocument()
    const resultsHeader = within(screen.getByLabelText("Audit details"))
    expect(resultsHeader.getByText("acme/Demo")).toBeInTheDocument()
    expect(resultsHeader.getByText("report-branch")).toBeInTheDocument()
    expect(resultsHeader.getByText("b".repeat(40))).toBeInTheDocument()
    expect(requested.some((url) => url.endsWith("/audits/8/report"))).toBe(false)
    if (direct) expect(requested.some((url) => url.endsWith("/api/projects/2/audits"))).toBe(false)
    await userEvent.click(screen.getByRole("link", { name: "Back to audits" }))
    expect(await screen.findByRole("heading", { name: "Project audits" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Audits" })).toHaveAttribute("aria-current", "page")
  })

  it("applies the selected version from the selectors above the header", async () => {
    stubProjects()
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    expect(await screen.findByText("Branch")).toBeDefined()
    expect(screen.getByText("Commit")).toBeDefined()
    expect(screen.queryByRole("button", { name: "Apply version" })).toBeNull()

    await waitFor(() => {
      expect(screen.getByLabelText("Search items")).toHaveValue("aaaaaaa")
      expect(screen.getByLabelText("Search items")).not.toBeDisabled()
    })
    await userEvent.clear(screen.getByLabelText("Search items"))
    await userEvent.type(screen.getByLabelText("Search items"), `${"b".repeat(40)}{enter}`)

    expect(await screen.findByText("Version main at bbbbbbb applied")).toBeDefined()
  })

  it("shows a stored pipeline and its captured configuration in Analysis", async () => {
    const seen: Array<{ url: string, body: unknown }> = []
    const waiting = (id: number, agentType: string, configuration: unknown = null) => ({
      id,
      evaluationId: 7,
      agentType,
      configuration,
      status: "Waiting",
      result: null,
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: null,
      finishedAt: null,
    })
    const captured = {
      model: { id: 1, name: "captured-model", providerId: 1, providerName: "OpenAI" },
      credential: { id: 2, name: "captured-credential", providerId: 1, providerName: "OpenAI" },
      temperature: 0.2, maxTokens: 2048,
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (init?.method === "POST" && url.endsWith("/architecture")) {
        seen.push({ url, body: JSON.parse(String(init.body)) as unknown })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify([{ id: 9, branch: "main", commitHash: "a".repeat(40),
          evaluationId: 7, derivedStatus: "Waiting", executions: [waiting(21, "orientation"), waiting(22, "architecture"),
            { ...waiting(23, "semantic_validation"), configuration: captured }] }]), { status: 200 })
      }
      if (url.includes("/agent-executions/23")) {
        return new Response(JSON.stringify({ ...waiting(23, "semantic_validation"), configuration: captured }), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ aaaaaaa · Waiting" }))

    expect(seen).toEqual([])

    // The run shows in the header card spinner.
    expect(await screen.findByText("Analyzing the project")).toBeDefined()

    // Sync stays disabled while the pipeline reads the checkout.
    expect(screen.getByRole("button", { name: "Sync" }).hasAttribute("disabled")).toBe(true)

    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    // The semantic_validation row finishes last, so it is the tracked run.
    expect(await screen.findByText("semantic_validation run #23")).toBeDefined()
    expect(within(screen.getByRole("heading", { name: "Quality audit" }).closest<HTMLElement>(".project-body")!).getAllByText("Waiting")).toHaveLength(3)
    expect(screen.getByRole("heading", { name: "Configuration used" })).toBeDefined()
    expect(screen.getByText("captured-model")).toBeDefined()
    expect(screen.getByText("captured-credential (#2)")).toBeDefined()
  })

  it("restores the last validation run without starting another pipeline", async () => {
    const seen: Array<{ url: string, body: unknown }> = []
    const waiting = (id: number, agentType: string) => ({
      id,
      evaluationId: 7,
      agentType,
      status: "Waiting",
      result: null,
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: null,
      finishedAt: null,
    })
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (init?.method === "POST" && url.endsWith("/architecture")) {
        seen.push({ url, body: JSON.parse(String(init?.body ?? "{}")) as unknown })
      }
      if (url.includes("/agent-executions/23")) {
        return new Response(JSON.stringify(waiting(23, "semantic_validation")), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    window.localStorage.setItem("analysis.lastExecution.2", "23")
    renderDetail("/projects/2/analysis")

    expect(await screen.findByText("semantic_validation run #23")).toBeDefined()
    expect(seen).toEqual([])
    expect(screen.getByRole("button", { name: "Sync" })).toBeDisabled()
  })

  it("renders parsed orientation content once its run completes", async () => {    const orientationResult = JSON.stringify({
      completion_status: "complete",
      orientation: {
        project_type: { statement: "A command-line tool.", status: "supported", evidence_ids: ["e1"] },
        purpose: null,
        components: [],
        starting_points: [],
        uncertainties: [],
      },
    })
    const waiting = (id: number, agentType: string) => ({
      id,
      evaluationId: 7,
      agentType,
      status: "Waiting",
      result: null,
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: null,
      finishedAt: null,
    })
    const completedOrientation = {
      ...waiting(21, "orientation"),
      status: "Completed",
      result: orientationResult,
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/agent-executions/21")) {
        return new Response(JSON.stringify(completedOrientation), { status: 200 })
      }
      if (url.includes("/api/projects/2/versions")) {
        return new Response(JSON.stringify([{
          id: 9,
          branch: "main",
          commitHash: "a".repeat(40),
          analysisStatus: "Pending",
          analyzedAt: null,
          evaluationId: 7,
          execution: completedOrientation,
          executions: [completedOrientation, waiting(22, "architecture"), waiting(23, "semantic_validation")],
          derivedStatus: "Waiting",
        }]), { status: 200 })
      }
      if (url.includes("/agent-executions/23")) {
        return new Response(JSON.stringify(waiting(23, "semantic_validation")), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    window.localStorage.setItem("analysis.lastExecution.2", "21")
    // Open the analysis section directly: result cards render there.
    renderDetail("/projects/2/analysis")

    await screen.findByText("acme/Demo")
    expect(await screen.findByText("orientation run #21")).toBeDefined()
    expect(await screen.findByText("Orientation")).toBeDefined()
    expect(await screen.findByText("A command-line tool.")).toBeDefined()
  })

  it("explains a failed architecture run with its issues", async () => {
    const failedArchitecture = JSON.stringify({
      completion_status: "failed",
      architecture: null,
      limitations: ["Snapshot capped."],
      execution_issues: [{ id: "issue:1", stage: "architecture", category: "call_limit", message: "Model-call limit reached." }],
    })
    const completed = (id: number, agentType: string, result: string | null) => ({
      id,
      evaluationId: 7,
      agentType,
      status: "Completed",
      result,
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    })
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/agent-executions/22")) {
        return new Response(JSON.stringify(completed(22, "architecture", failedArchitecture)), { status: 200 })
      }
      if (url.includes("/api/projects/2/versions")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    window.localStorage.setItem("analysis.lastExecution.2", "22")
    renderDetail("/projects/2/analysis")

    await screen.findByText("acme/Demo")
    expect(await screen.findByText("call_limit")).toBeDefined()
    expect(screen.getByText(hiddenErrorMessage)).toBeVisible()
    expect(screen.queryByText("Model-call limit reached.", { exact: false })).not.toBeInTheDocument()
    expect(await screen.findByText("Snapshot capped.")).toBeDefined()
  })

  it("keeps graph extraction enabled after a completed sync task arrives over WebSocket", async () => {
    const sockets: EventTarget[] = []
    class TaskSocket extends EventTarget {
      constructor() { super(); sockets.push(this) }
      close() {}
    }
    stubProjects()
    globalThis.WebSocket = TaskSocket as unknown as typeof WebSocket
    renderDetail("/projects/2")
    const analyze = await screen.findByRole("button", { name: "Analyze" })
    await waitFor(() => expect(analyze).toBeEnabled())
    await act(async () => {
      for (const socket of sockets) socket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "task.updated",
        task: { id: 91, projectId: 2, kind: "pull", status: "Running", command: null, description: "Syncing", exitCode: null } }) }))
    })
    expect(analyze).toBeDisabled()
    await act(async () => {
      for (const socket of sockets) socket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "task.updated",
        task: { id: 91, projectId: 2, kind: "pull", status: "Succeded", command: null, description: "Synced", exitCode: 0 } }) }))
    })
    await waitFor(() => expect(analyze).toBeEnabled())
  })

  it("prevents starting graph extraction during sync while audit setup remains separate", async () => {
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/sync")) {
        // The sync never settles: the button must stay off meanwhile.
        return new Promise<Response>(() => {})
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    const analyze = await screen.findByRole("button", { name: "Analyze" })
    await waitFor(() => expect(analyze.hasAttribute("disabled")).toBe(false))

    await userEvent.click(screen.getByRole("button", { name: "Sync" }))

    expect(screen.getByRole("button", { name: "Analyze" })).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))
    expect(await screen.findByRole("heading", { name: "Quality audit" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Start audit" })).toBeDisabled()
  })

  it("checks out an analyzed version and shows its stored run", async () => {
    const completed = {
      id: 21,
      evaluationId: 7,
      agentType: "analyzer",
      status: "Completed",
      result: "{\"kind\":\"library\"}",
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    const architectCompleted = { ...completed, id: 31, agentType: "architect", result: "{\"style\":\"layered\"}" }
    const waitingRun = { ...completed, id: 22, status: "Waiting", result: null, finishedAt: null }
    const versions = [
      { id: 9, branch: "main", commitHash: "b".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 7, executions: [completed, architectCompleted], derivedStatus: "Completed" },
      { id: 10, branch: "main", commitHash: "c".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 8, executions: [waitingRun], derivedStatus: "Waiting" },
    ]
    const seen: string[] = []
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify(versions), { status: 200 })
      }
      if (url.includes("/agent-executions/22")) {
        return new Response(JSON.stringify(waitingRun), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      if (url.includes("/git/checkout") && !url.includes("checkout-branch")) {
        seen.push(String(init?.body ?? ""))
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ bbbbbbb · Completed" }))

    expect(await screen.findByText(`(HEAD detached at ${"b".repeat(40)}) - select a branch to re-attach`)).toBeDefined()
    expect(seen[0]).toContain("b".repeat(40))

    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    // The architect carries the final verdict, so a version with both rows
    // shows the architect run.
    expect(await screen.findByText("architect run #31")).toBeDefined()
    expect(within(screen.getByRole("heading", { name: "Quality audit" }).closest<HTMLElement>(".project-body")!).getAllByText("Completed")).toHaveLength(2)

    // A second pick moves the detached checkout without re-attaching first.
    await userEvent.click(screen.getByRole("button", { name: "Overview" }))
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "main @ bbbbbbb · Completed" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ ccccccc · Waiting" }))

    expect(await screen.findByText(`(HEAD detached at ${"c".repeat(40)}) - select a branch to re-attach`)).toBeDefined()
    expect(seen[1]).toContain("c".repeat(40))

    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    // A version with only the analyzer row falls back to it.
    expect(await screen.findByText("analyzer run #22")).toBeDefined()
  })

  it("does not toast when showing a stored analysis", async () => {
    const completed = {
      id: 21,
      evaluationId: 7,
      agentType: "analyzer",
      status: "Completed",
      result: "{\"kind\":\"library\"}",
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify([
          { id: 9, branch: "main", commitHash: "b".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 7, executions: [completed], derivedStatus: "Completed" },
        ]), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ bbbbbbb · Completed" }))

    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    expect(await screen.findByText("analyzer run #21")).toBeDefined()
    expect(screen.queryByText("Analysis completed")).toBeNull()
  })

  it("shows the analysis verdict in Overview", async () => {
    const completed = {
      id: 21,
      evaluationId: 7,
      agentType: "orientation",
      status: "Completed",
      result: "{\"completion_status\":\"complete\",\"orientation\":{\"project_type\":{\"statement\":\"A command-line tool.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]},\"purpose\":null,\"components\":[],\"starting_points\":[],\"uncertainties\":[]}}",
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify([
          { id: 9, branch: "main", commitHash: "b".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 7, executions: [completed], derivedStatus: "Completed" },
        ]), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ bbbbbbb · Completed" }))

    expect(await screen.findByText("acme/Demo")).toBeDefined()
    // The Overview summary card shows the orientation verdict.
    expect(await screen.findByText("Summary")).toBeDefined()
    expect(screen.getByText("Project type")).toBeDefined()
    expect(screen.getByText("A command-line tool.")).toBeDefined()
    expect(screen.queryByText("Analyzing")).toBeNull()

    await userEvent.click(screen.getByRole("button", { name: "Analysis" }))

    expect(await screen.findByText("orientation run #21")).toBeDefined()
  })

  it("shows an Analyzing badge while the run is open", async () => {
    const waiting = (id: number, agentType: string) => ({
      id,
      evaluationId: 7,
      agentType,
      status: "Waiting",
      result: null,
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: null,
      finishedAt: null,
    })
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes("/agent-executions/23")) {
        return new Response(JSON.stringify(waiting(23, "semantic_validation")), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    window.localStorage.setItem("analysis.lastExecution.2", "23")
    renderDetail("/projects/2")

    await screen.findByText("Analyzing the project")

    const headerRow = screen.getByRole("heading", { name: "acme/Demo" }).parentElement
    if (headerRow === null) {
      throw new Error("project header row not found")
    }
    expect(within(headerRow as HTMLElement).getByText("Analyzing")).toBeDefined()
    expect(screen.queryByText("library")).toBeNull()
  })

  it("shows the pipeline summary in overview with a button to the analysis", async () => {
    const base = {
      evaluationId: 7,
      status: "Completed",
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    const orientation = {
      ...base,
      id: 21,
      agentType: "orientation",
      result: "{\"completion_status\":\"complete\",\"orientation\":{\"project_type\":{\"statement\":\"A command-line tool.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]},\"purpose\":null,\"components\":[],\"starting_points\":[],\"uncertainties\":[]}}",
    }
    const architecture = {
      ...base,
      id: 22,
      agentType: "architecture",
      result: "{\"completion_status\":\"complete\",\"architecture\":{\"organization\":[],\"connections\":[],\"closest_architecture\":{\"pattern\":\"layered\",\"assessment\":{\"statement\":\"Layers are visible.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]}},\"deviations\":[],\"infrastructure\":[],\"uncertainties\":[]}}",
    }
    const validation = {
      ...base,
      id: 23,
      agentType: "semantic_validation",
      result: "{\"completion_status\":\"complete\",\"verdict\":\"accepted\",\"selected_target_ids\":[],\"pending_target_ids\":[],\"findings\":[]}",
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify([
          { id: 9, branch: "main", commitHash: "b".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 7, executions: [orientation, architecture, validation], derivedStatus: "Completed" },
        ]), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ bbbbbbb · Completed" }))

    // Header carries every stage verdict (and the Overview summary repeats them).
    expect(await screen.findByText("A command-line tool.")).toBeDefined()

    // The Overview summary shows key details without the full listing.
    expect(await screen.findByText("Summary")).toBeDefined()
    expect(screen.getByText("layered")).toBeDefined()
    expect(screen.getByText("accepted")).toBeDefined()

    // The button navigates to the analysis subpage without a reload.
    await userEvent.click(screen.getByRole("button", { name: "View full analysis" }))

    expect(await screen.findByRole("heading", { name: "Orientation" })).toBeDefined()
    expect(screen.getByRole("heading", { name: "Architecture" })).toBeDefined()
    expect(screen.getByRole("heading", { name: "Semantic validation" })).toBeDefined()
    expect(screen.getByText("orientation run #21")).toBeDefined()
    expect(screen.getByText("architecture run #22")).toBeDefined()
    expect(screen.getByText("semantic_validation run #23")).toBeDefined()
    expect(screen.queryByText("Summary")).toBeNull()
  })

  it("renders the full analysis at the analysis subpage", async () => {
    const base = {
      evaluationId: 7,
      status: "Completed",
      error: null,
      inputTokens: null,
      outputTokens: null,
      createdAt: "2026-01-01",
      startedAt: "2026-01-01",
      finishedAt: "2026-01-01",
    }
    const orientation = {
      ...base,
      id: 21,
      agentType: "orientation",
      result: "{\"completion_status\":\"complete\",\"orientation\":{\"project_type\":{\"statement\":\"A command-line tool.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]},\"purpose\":null,\"components\":[{\"name\":\"core\",\"file_ids\":[\"f1\"],\"responsibility\":{\"statement\":\"Runs the audit.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]}}],\"starting_points\":[],\"uncertainties\":[]}}",
    }
    const architecture = {
      ...base,
      id: 22,
      agentType: "architecture",
      result: "{\"completion_status\":\"complete\",\"architecture\":{\"organization\":[{\"name\":\"core\",\"file_ids\":[\"f1\"],\"responsibility\":{\"statement\":\"Holds the core logic.\",\"status\":\"supported\",\"evidence_ids\":[\"e1\"]}}],\"connections\":[],\"closest_architecture\":null,\"deviations\":[],\"infrastructure\":[],\"uncertainties\":[]}}",
    }
    const validation = {
      ...base,
      id: 23,
      agentType: "semantic_validation",
      result: "{\"completion_status\":\"complete\",\"verdict\":\"accepted\",\"selected_target_ids\":[],\"pending_target_ids\":[],\"findings\":[]}",
    }
    stubFetch((url, init) => {
      if (url.includes("/api/tasks/active")) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.endsWith("/versions")) {
        return new Response(JSON.stringify([
          { id: 9, branch: "main", commitHash: "b".repeat(40), analysisStatus: "Pending", analyzedAt: null, evaluationId: 7, executions: [orientation, architecture, validation], derivedStatus: "Completed" },
        ]), { status: 200 })
      }
      if (url.includes("/agent-executions/")) {
        return new Response(JSON.stringify({ message: "Agent execution not found" }), { status: 404 })
      }
      return gitResponse(url, init) ?? new Response(JSON.stringify(rows), { status: 200 })
    })
    renderDetail("/projects/2/analysis")

    await screen.findByText("acme/Demo")
    await userEvent.click(screen.getByRole("tab", { name: /Analyzed/ }))
    await userEvent.click(screen.getByRole("button", { name: "Select an analyzed version" }))
    await userEvent.click(screen.getByRole("option", { name: "main @ bbbbbbb · Completed" }))

    // All three runs, each result in its own card.
    expect(await screen.findByText("orientation run #21")).toBeDefined()
    expect(screen.getByText("architecture run #22")).toBeDefined()
    expect(screen.getByText("semantic_validation run #23")).toBeDefined()
    const orientationCard = screen.getByRole("heading", { name: "Orientation" }).closest(".ui-card")
    const architectureCard = screen.getByRole("heading", { name: "Architecture" }).closest(".ui-card")
    const validationCard = screen.getByRole("heading", { name: "Semantic validation" }).closest(".ui-card")
    expect(orientationCard).not.toBeNull()
    expect(architectureCard).not.toBeNull()
    expect(validationCard).not.toBeNull()
    expect(orientationCard).not.toBe(architectureCard)
    expect(architectureCard).not.toBe(validationCard)
    // Orientation sections are shown once in the analysis view.
    expect(screen.getAllByText("A command-line tool.").length).toBe(1)
    expect(screen.getByText("Holds the core logic.", { exact: false })).toBeDefined()
    // The summary card belongs to Overview, not to the analysis subpage.
    expect(screen.queryByText("Summary")).toBeNull()
  })

  it("redirects unknown sections to overview", async () => {
    stubProjects()
    renderDetail("/projects/2/nope")

    expect(await screen.findByText("acme/Demo")).toBeDefined()
    expect(screen.queryByText("Select a file to preview")).toBeNull()
    expect(screen.queryByText("No analysis yet — pick a version and press Analyze")).toBeNull()
  })
})
