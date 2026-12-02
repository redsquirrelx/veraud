export interface HelpImage {
  src: string
  alt: string
  caption?: string
}

export interface HelpSection {
  id: string
  title: string
  paragraphs: string[]
  bullets: string[]
  images?: HelpImage[]
}

/** Shared callout styling: paragraphs beginning with a known label are highlighted. */
export function noteClass(text: string): string | undefined {
  if (/^(Precaución|Caution):/.test(text)) return "help-reader-note help-reader-warning"
  if (/^(Nota|Note):/.test(text)) return "help-reader-note"
  if (/^(Importante|Important):/.test(text)) return "help-reader-note help-reader-important"
  return undefined
}
