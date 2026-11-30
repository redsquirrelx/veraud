import { createContext, useContext } from "react"

export interface HelpContextValue {
  /** Open the app-wide quick-access manual modal. */
  openHelp: () => void
}

export const HelpContext = createContext<HelpContextValue>({ openHelp: () => {} })

export function useHelp() {
  return useContext(HelpContext)
}
