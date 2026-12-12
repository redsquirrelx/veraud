import { useTranslation } from "react-i18next"
import { Tooltip } from "./Tooltip.tsx"
import { HelpIcon } from "./icons.tsx"
import { formatNumber } from "../i18n/format.ts"
import "./FieldLimitHint.css"

interface FieldLimitHintProps {
  minimum?: number | null
  exclusiveMinimum?: number | null
  maximum?: number | null
  defaultValue?: number | string | null
  note?: string
}

/** Circled "?" beside a numeric field; hover/focus shows its allowed range. */
export function FieldLimitHint({ minimum, exclusiveMinimum, maximum, defaultValue, note }: FieldLimitHintProps) {
  const { t } = useTranslation("common")
  const parts: string[] = []
  if (minimum != null && maximum != null) parts.push(t("ui.fieldLimits.range", { min: formatNumber(minimum), max: formatNumber(maximum) }))
  else if (minimum != null) parts.push(t("ui.fieldLimits.minimum", { min: formatNumber(minimum) }))
  else if (exclusiveMinimum != null) parts.push(t("ui.fieldLimits.exclusiveMinimum", { min: formatNumber(exclusiveMinimum) }))
  else if (maximum != null) parts.push(t("ui.fieldLimits.maximum", { max: formatNumber(maximum) }))
  if (defaultValue != null && defaultValue !== "") {
    parts.push(t("ui.fieldLimits.default", { default: typeof defaultValue === "number" ? formatNumber(defaultValue) : String(defaultValue) }))
  }
  if (note) parts.push(note)
  const content = parts.join(" · ")
  if (!content) return null
  const label = t("ui.fieldLimits.hint")
  return <Tooltip content={content}>
    {(tooltipProps) => <span {...tooltipProps} tabIndex={0} role="button" aria-label={label} className="ui-field-limit-hint">
      <HelpIcon size={13} />
    </span>}
  </Tooltip>
}
