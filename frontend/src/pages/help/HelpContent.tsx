import { useTranslation } from "react-i18next"
import { Card } from "../../shared/ui-kit/index.ts"
import "./HelpContent.css"

export interface HelpSection {
  id: string
  title: string
  paragraphs: string[]
  bullets: string[]
}

/** The manual body, shared by the /ayuda page and the quick-access drawer. */
export function HelpContent() {
  const { t } = useTranslation("help")
  const sections = t("sections", { returnObjects: true }) as unknown as HelpSection[]

  return <>
    <nav className="help-contents" aria-label={t("contents")}>
      <p className="label">{t("contents")}</p>
      <ul>
        {sections.map((section) => <li key={section.id}>
          <a href={`#${section.id}`}>{section.title}</a>
        </li>)}
      </ul>
    </nav>
    <div className="help-sections">
      {sections.map((section) => <Card key={section.id}>
        <section id={section.id} className="help-section" aria-labelledby={`${section.id}-title`}>
          <h2 id={`${section.id}-title`}>{section.title}</h2>
          {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {section.bullets.length > 0 && <ul>
            {section.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}
          </ul>}
        </section>
      </Card>)}
    </div>
  </>
}
