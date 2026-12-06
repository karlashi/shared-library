import { useTranslation } from 'react-i18next'
import { LANGUAGE_CODES, OTHER_LANGUAGES_VALUE } from '../constants/languages'

export function LanguageCheckboxes({
  value,
  onChange,
  includeOthers = false,
  chipStyle = false,
}: {
  value: string[]
  onChange: (languages: string[]) => void
  /** Adds an "Others" option (filter-only) covering any language outside LANGUAGE_CODES. */
  includeOthers?: boolean
  /** Renders as pill/chip buttons instead of checkboxes. Used in the collapsible filter panel. */
  chipStyle?: boolean
}) {
  const { t } = useTranslation()

  const toggle = (code: string) => {
    onChange(value.includes(code) ? value.filter((c) => c !== code) : [...value, code])
  }

  const codes: string[] = includeOthers ? [...LANGUAGE_CODES, OTHER_LANGUAGES_VALUE] : [...LANGUAGE_CODES]

  if (chipStyle) {
    return (
      <>
        {codes.map((code) => {
          const active = value.includes(code)
          const label = code === OTHER_LANGUAGES_VALUE ? t('languages.others') : t(`languages.${code}`)
          return (
            <button
              key={code}
              type="button"
              onClick={() => toggle(code)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                active
                  ? 'border-purple-300 bg-purple-50 font-medium text-purple-700'
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {label}
            </button>
          )
        })}
      </>
    )
  }

  return (
    <div className="flex flex-wrap gap-3">
      {codes.map((code) => (
        <label key={code} className="flex items-center gap-1.5 text-sm text-gray-700">
          <input type="checkbox" checked={value.includes(code)} onChange={() => toggle(code)} />
          {code === OTHER_LANGUAGES_VALUE ? t('languages.others') : t(`languages.${code}`)}
        </label>
      ))}
    </div>
  )
}
