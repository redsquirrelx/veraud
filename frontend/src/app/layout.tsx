import { Outlet } from "react-router-dom"
import { Dock } from "./dock.tsx"
import { ToastProvider } from "./toasts.tsx"
import { SettingsProvider } from "./settingsContext.tsx"
import { HelpProvider } from "./HelpProvider.tsx"
import { ExecutionExplorerProvider } from "../shared/execution-explorer/index.ts"
import { useBackendStatus } from "./useBackendStatus.ts"
import "./layout.css"

export type AppLayoutContext = ReturnType<typeof useBackendStatus>

export function AppLayout() {
  const services = useBackendStatus()

  return (
    <ToastProvider>
      <ExecutionExplorerProvider>
        <div className="app">
          <SettingsProvider>
            <HelpProvider>
              <Outlet context={services satisfies AppLayoutContext} />
              <Dock />
            </HelpProvider>
          </SettingsProvider>
        </div>
      </ExecutionExplorerProvider>
    </ToastProvider>
  )
}
