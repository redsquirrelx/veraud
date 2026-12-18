import { useState, type ReactNode } from "react"
import { HelpModal } from "../pages/help/HelpModal.tsx"
import { HelpContext } from "./helpContext.ts"

/** Owns the single app-wide manual modal, so it appears once regardless of
 *  how many layouts render the navigation control. */
export function HelpProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return <HelpContext.Provider value={{ openHelp: () => setOpen(true) }}>
    {children}
    <HelpModal open={open} onClose={() => setOpen(false)} />
  </HelpContext.Provider>
}
