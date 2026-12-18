import { useRef, useState, type ComponentType } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import {
  ActivityIcon, Button, CheckIcon, ChevronLeftIcon, ChevronRightIcon, CodeIcon, DatabaseIcon,
  GridIcon, IconButton, ItemSelector, ListIcon, Modal, ShieldIcon, SlidersIcon,
} from "../../shared/ui-kit/index.ts"
import { noteClass, type HelpSection } from "./helpSection.ts"
import "./HelpModal.css"

interface Props {
  open: boolean
  onClose: () => void
}

const sectionIcons: Record<string, ComponentType<{ size?: number }>> = {
  quickstart: CheckIcon,
  projects: GridIcon,
  sections: ListIcon,
  audits: ShieldIcon,
  results: ActivityIcon,
  suite: CodeIcon,
  settings: SlidersIcon,
  glossary: DatabaseIcon,
}

function searchable(section: HelpSection): string {
  const captions = (section.images ?? []).flatMap((image) => [image.alt, image.caption ?? ""])
  return [section.title, ...section.paragraphs, ...section.bullets, ...captions].join(" ").toLocaleLowerCase()
}

/** Documentation Explorer: persistent section index plus a single-section reader.
 *  Content is read from the same `help` namespace used by the full manual page. */
export function HelpModal({ open, onClose }: Props) {
  const { t } = useTranslation("help")
  const navigate = useNavigate()
  const readerRef = useRef<HTMLDivElement>(null)
  const sections = t("sections", { returnObjects: true }) as unknown as HelpSection[]
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState(sections[0]?.id ?? "")
  const [indexVisible, setIndexVisible] = useState(true)

  const visibleSections = sections.filter((section) => searchable(section).includes(query.trim().toLocaleLowerCase()))
  const activeIndex = Math.max(0, visibleSections.findIndex((section) => section.id === selectedId))
  const active = visibleSections[activeIndex]

  function select(id: string) {
    setSelectedId(id)
    if (readerRef.current) readerRef.current.scrollTop = 0
  }

  function move(delta: number) {
    const next = visibleSections[activeIndex + delta]
    if (next) select(next.id)
  }

  return <Modal open={open} label={t("title")} title={t("title")} onClose={onClose}>
    <div className="help-explorer">
      <div className="help-explorer-head">
        <input className="ui-input help-explorer-search" type="search"
          aria-label={t("searchPlaceholder")} placeholder={t("searchPlaceholder")}
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="help-explorer-intro-copy">
          <span className="help-explorer-icon"><ListIcon size={18} /></span>
          <p className="settings-hint">{t("subtitle")}</p>
        </div>
        <IconButton ariaLabel={t(indexVisible ? "hideIndex" : "showIndex")} variant="ghost" size="sm"
          onClick={() => setIndexVisible((value) => !value)}>
          {indexVisible ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </div>

      <div className="help-explorer-body">
        {indexVisible && <div className="help-explorer-sidebar">
        <p className="label help-explorer-index-label">{t("contents")}</p>
        <nav className="help-explorer-index" aria-label={t("contents")}>
          {visibleSections.map((section) => {
            const Icon = sectionIcons[section.id] ?? ListIcon
            const isActive = section.id === active?.id
            return <button key={section.id} type="button"
              className={`help-explorer-nav-item${isActive ? " help-explorer-nav-item-active" : ""}`}
              aria-current={isActive ? "true" : undefined} onClick={() => select(section.id)}>
              <Icon size={16} />
              <span>{section.title}</span>
            </button>
          })}
          {visibleSections.length === 0 && <p className="settings-hint">{t("noResults")}</p>}
        </nav>
        </div>}

        <div className="help-explorer-mobile-select">
          <ItemSelector items={visibleSections.map((section) => ({ id: section.id, label: section.title }))}
            selectedId={active?.id ?? null} onSelect={select} hasMore={false} onLoadMore={() => {}}
            label={t("selectSection")} emptyText={t("noResults")} size="compact" />
        </div>

        <div className="help-reader" ref={readerRef} aria-live="polite">
          {active ? <>
            <h2>{active.title}</h2>
            {active.paragraphs.map((paragraph, index) => <p key={index} className={noteClass(paragraph)}>{paragraph}</p>)}
            {active.bullets.length > 0 && (active.id === "quickstart"
              ? <ol className="help-reader-steps">{active.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}</ol>
              : <ul>{active.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}</ul>)}
            {active.images?.map((image, index) => <figure className="help-figure" key={index}>
              <img src={image.src} alt={image.alt} loading="lazy" />
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>)}
          </> : <p>{t("noResults")}</p>}
        </div>
      </div>

      <div className="help-explorer-footer">
        <span className="label">
          {t("progressCompact", { current: visibleSections.length ? activeIndex + 1 : 0, total: visibleSections.length })}
        </span>
        <div className="help-explorer-footer-actions">
          <Button variant="secondary" disabled={activeIndex <= 0} onClick={() => move(-1)}>{t("previous")}</Button>
          <Button variant="secondary" disabled={activeIndex >= visibleSections.length - 1} onClick={() => move(1)}>{t("next")}</Button>
          <Button variant="secondary" onClick={() => { onClose(); navigate("/ayuda") }}>{t("openFull")}</Button>
        </div>
      </div>
    </div>
  </Modal>
}
