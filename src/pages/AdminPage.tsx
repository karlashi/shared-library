import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { Header } from '../components/Header'
import {
  useProfiles,
  useSettings,
  useSetSetting,
  useApproveProfile,
  useSetAdminRole,
  useDeactivateProfile,
  useReactivateProfile,
} from '../services/queries'
import type { Settings } from '../services/settings'
import { SETTING_DEFAULTS } from '../services/settings'

// ── small helper: editable setting field ──────────────────────────────────────
function SettingField({
  label,
  hint,
  settingKey,
  value,
  multiline = false,
  placeholder,
}: {
  label: string
  hint?: string
  settingKey: keyof Settings
  value: string
  multiline?: boolean
  placeholder?: string
}) {
  const [draft, setDraft] = useState(value)
  const [saved, setSaved] = useState(false)
  const setSetting = useSetSetting()

  useEffect(() => { setDraft(value) }, [value])

  const save = () => {
    setSetting.mutate(
      { key: settingKey, value: draft },
      {
        onSuccess: () => {
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
        },
      }
    )
  }

  const changed = draft !== value

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
      {multiline ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder={placeholder}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      ) : (
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      )}
      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={!changed || setSetting.isPending}
          className="rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          {setSetting.isPending ? 'Guardando…' : 'Guardar'}
        </button>
        {saved && <span className="text-sm text-green-700">✅ Guardado</span>}
        {setSetting.isError && <span className="text-sm text-red-600">Error al guardar</span>}
      </div>
    </div>
  )
}

// ── main page ─────────────────────────────────────────────────────────────────
export function AdminPage() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const isAdmin = !!profile?.is_admin

  const { data: profiles = [], isLoading: profilesLoading } = useProfiles()
  const { data: settings, isLoading: settingsLoading } = useSettings()
  const approveProfile = useApproveProfile()
  const setAdminRole = useSetAdminRole()
  const deactivate = useDeactivateProfile()
  const reactivate = useReactivateProfile()

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
          <Header />
          <p className="text-gray-600">{t('admin.notAdmin')}</p>
        </div>
      </div>
    )
  }

  const pending = profiles.filter((p) => !p.approved && !p.deleted)
  const active = profiles.filter((p) => p.approved && !p.deleted && p.id !== profile?.id)
  const deactivated = profiles.filter((p) => p.deleted)

  const s = settings ?? SETTING_DEFAULTS

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <Header />
        <h1 className="mb-8 text-2xl font-semibold text-gray-900">{t('admin.heading')}</h1>

        {/* ── SECTION: Site ─────────────────────────────────────────── */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
            {t('admin.siteSection')}
          </h2>
          {settingsLoading ? (
            <p className="text-sm text-gray-500">{t('common.loading')}</p>
          ) : (
            <div className="flex flex-col gap-5">
              <SettingField
                label={t('admin.libraryNameLabel')}
                hint={t('admin.libraryNameHint')}
                settingKey="library_name"
                value={s.library_name}
              />
              <SettingField
                label={t('admin.requireApprovalLabel')}
                hint={t('admin.requireApprovalHint')}
                settingKey="require_approval"
                value={s.require_approval}
              />
            </div>
          )}
        </section>

        {/* ── SECTION: WhatsApp ─────────────────────────────────────── */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
            {t('admin.whatsappSection')}
          </h2>
          {settingsLoading ? (
            <p className="text-sm text-gray-500">{t('common.loading')}</p>
          ) : (
            <div className="flex flex-col gap-5">
              <SettingField
                label={t('admin.whatsappUrlLabel')}
                hint={t('admin.whatsappUrlHint')}
                settingKey="whatsapp_group_url"
                value={s.whatsapp_group_url}
                placeholder="https://chat.whatsapp.com/…"
              />
              <SettingField
                label={t('admin.whatsappTemplateLabel')}
                hint={t('admin.whatsappTemplateHint')}
                settingKey="whatsapp_message_template"
                value={s.whatsapp_message_template}
                multiline
              />
              <div className="rounded-md bg-gray-50 border border-gray-200 px-3 py-2.5 text-xs text-gray-600">
                <p className="mb-1 font-medium text-gray-700">{t('admin.whatsappPlaceholders')}</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><code className="font-mono">{'{{title}}'}</code> — {t('admin.phTitle')}</li>
                  <li><code className="font-mono">{'{{owner}}'}</code> — {t('admin.phOwner')}</li>
                  <li><code className="font-mono">{'{{url}}'}</code> — {t('admin.phUrl')}</li>
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* ── SECTION: Messages for new members ─────────────────────── */}
        <section className="mb-10">
          <h2 className="mb-2 text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
            {t('admin.messagesSection')}
          </h2>
          <p className="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {t('admin.messagesPublicWarning')}
          </p>
          {settingsLoading ? (
            <p className="text-sm text-gray-500">{t('common.loading')}</p>
          ) : (
            <div className="flex flex-col gap-5">
              <SettingField
                label={t('admin.signupNoticeLabel')}
                hint={t('admin.signupNoticeHint')}
                settingKey="signup_notice"
                value={s.signup_notice}
                multiline
              />
              <SettingField
                label={t('admin.pendingMessageLabel')}
                hint={t('admin.pendingMessageHint')}
                settingKey="pending_message"
                value={s.pending_message}
                multiline
              />
            </div>
          )}
        </section>

        {/* ── SECTION: Members ──────────────────────────────────────── */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
            {t('admin.membersSection')}
          </h2>

          {profilesLoading ? (
            <p className="text-sm text-gray-500">{t('common.loading')}</p>
          ) : (
            <div className="flex flex-col gap-6">

              {/* Pending approval */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-amber-800 uppercase tracking-wide">
                  {t('admin.pendingTitle')} {pending.length > 0 && <span className="ml-1 rounded-full bg-amber-200 px-2 py-0.5 text-xs">{pending.length}</span>}
                </h3>
                {pending.length === 0 ? (
                  <p className="text-sm text-gray-500">{t('admin.noPending')}</p>
                ) : (
                  <ul className="space-y-2">
                    {pending.map((p) => (
                      <li key={p.id} className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
                        <div>
                          <span className="font-medium text-gray-900">{p.name}</span>
                          {p.location && <span className="ml-2 text-xs text-gray-500">({p.location})</span>}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => approveProfile.mutate(p.id)}
                            disabled={approveProfile.isPending}
                            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            {t('admin.approve')}
                          </button>
                          <button
                            onClick={() => { if (window.confirm(t('admin.deactivateConfirm', { name: p.name }))) deactivate.mutate(p.id) }}
                            disabled={deactivate.isPending}
                            className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            {t('admin.reject')}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Active members */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  {t('admin.activeTitle')}
                </h3>
                {active.length === 0 ? (
                  <p className="text-sm text-gray-500">{t('admin.noActive')}</p>
                ) : (
                  <ul className="space-y-2">
                    {active.map((p) => (
                      <li key={p.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2.5">
                        <div>
                          <span className="font-medium text-gray-900">{p.name}</span>
                          {p.location && <span className="ml-2 text-xs text-gray-500">({p.location})</span>}
                          {p.is_admin && (
                            <span className="ml-2 rounded bg-purple-100 px-1.5 py-0.5 text-xs font-medium text-purple-700">
                              {t('admin.adminBadge')}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setAdminRole.mutate({ userId: p.id, isAdmin: !p.is_admin })}
                            disabled={setAdminRole.isPending}
                            className="rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                          >
                            {p.is_admin ? t('admin.removeAdmin') : t('admin.makeAdmin')}
                          </button>
                          <button
                            onClick={() => { if (window.confirm(t('admin.deactivateConfirm', { name: p.name }))) deactivate.mutate(p.id) }}
                            disabled={deactivate.isPending}
                            className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            {t('admin.deactivate')}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Deactivated */}
              {deactivated.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-400 uppercase tracking-wide">
                    {t('admin.deactivatedTitle')}
                  </h3>
                  <ul className="space-y-2">
                    {deactivated.map((p) => (
                      <li key={p.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
                        <span className="text-gray-500 line-through">{p.name}</span>
                        <button
                          onClick={() => reactivate.mutate(p.id)}
                          disabled={reactivate.isPending}
                          className="rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                        >
                          {t('admin.reactivate')}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          )}
        </section>

      </div>
    </div>
  )
}
