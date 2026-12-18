import { afterEach, describe, expect, it } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { useTasks } from "../../../../frontend/src/shared/task-manager/useTasks.ts"

const realFetch = globalThis.fetch
const realWebSocket = globalThis.WebSocket

type Listener = (event: { data: string }) => void

class FakeSocket {
  static instances: FakeSocket[] = []
  listeners: Record<string, Listener[]> = {}
  url: string

  constructor(url: string) {
    this.url = url
    FakeSocket.instances.push(this)
  }

  addEventListener(type: string, listener: Listener) {
    if (this.listeners[type] === undefined) {
      this.listeners[type] = []
    }
    this.listeners[type].push(listener)
  }

  push(data: unknown) {
    for (const listener of this.listeners["message"] ?? []) {
      listener({ data: JSON.stringify(data) })
    }
  }

  emit(type: string) {
    for (const listener of this.listeners[type] ?? []) {
      listener({ data: "" })
    }
  }

  close() {}
}

afterEach(() => {
  globalThis.fetch = realFetch
  globalThis.WebSocket = realWebSocket
  FakeSocket.instances = []
})

describe("useTasks", () => {
  it("loads initial tasks and follows ws updates", async () => {
    globalThis.fetch = (async () => {
      return new Response(JSON.stringify([
        { id: 1, projectId: 2, repositoryOwner: "acme", repositoryName: "Demo", description: "cloning acme/Demo", command: "git clone --depth 1 url /workspace/Demo", status: "Queued", exitCode: null },
      ]), { status: 200 })
    }) as typeof fetch
    globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket

    const { result } = renderHook(() => useTasks())

    await waitFor(() => {
      expect(result.current.length).toBe(1)
      expect(result.current[0]?.command).toBe("git clone --depth 1 url /workspace/Demo")
    })

    const socket = FakeSocket.instances[0]
    socket?.push({ type: "task.updated", task: { id: 2, projectId: 3, repositoryOwner: "acme", repositoryName: "Other", description: "cloning acme/Other", status: "Running", exitCode: null } })

    await waitFor(() => {
      expect(result.current.length).toBe(2)
    })

    socket?.push({ type: "task.updated", task: { id: 1, projectId: 2, repositoryOwner: "acme", repositoryName: "Demo", description: "cloning acme/Demo", command: "git clone --depth 1 url /workspace/Demo", status: "Succeded", exitCode: 0 } })

    await waitFor(() => {
      expect(result.current.map((task) => task.id)).toEqual([1, 2])
    })
    await waitFor(() => {
      expect(result.current.find((task) => task.id === 1)?.status).toBe("Succeded")
      expect(result.current.find((task) => task.id === 1)?.command).toBe("git clone --depth 1 url /workspace/Demo")
    })
  })

  it("starts empty when the backend is down", async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      throw new Error("down")
    }) as typeof fetch
    globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket

    const { result } = renderHook(() => useTasks())

    await waitFor(() => {
      expect(calls).toBeGreaterThan(0)
    })
    expect(result.current).toEqual([])
  })

  it("reconnects and reloads after the socket closes", async () => {
    globalThis.fetch = (async () => {
      return new Response(JSON.stringify([]), { status: 200 })
    }) as typeof fetch
    globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket

    renderHook(() => useTasks(30))

    await waitFor(() => {
      expect(FakeSocket.instances.length).toBe(1)
    })

    FakeSocket.instances[0]?.emit("close")

    await waitFor(() => {
      expect(FakeSocket.instances.length).toBe(2)
    })
  })
})
