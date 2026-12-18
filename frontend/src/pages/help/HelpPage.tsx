import { useTranslation } from "react-i18next"
import { HelpContent } from "./HelpContent.tsx"
import "./HelpPage.css"

/** Full manual page: deep-linkable, printable and comfortable for long reading. */
export function HelpPage() {
  const { t } = useTranslation("help")

  return <section className="page help-page">
    <div className="help-heading">
      <h1>{t("title")}</h1>
      <p>{t("subtitle")}</p>
    </div>
    <HelpContent />
  </section>
}
