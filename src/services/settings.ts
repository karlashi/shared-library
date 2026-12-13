import { supabase } from './supabaseClient'

export type Settings = {
  library_name: string
  whatsapp_group_url: string
  whatsapp_message_template: string
  require_approval: string // 'true' | 'false'
  signup_notice: string // shown on the sign-up form (publicly readable)
  pending_message: string // shown to unapproved members (publicly readable)
}

export const SETTING_DEFAULTS: Settings = {
  library_name: 'Biblioteca Compartida',
  whatsapp_group_url: '',
  whatsapp_message_template:
    'Hola! Me gustaría pedir prestado «{{title}}» (de {{owner}}). 📚\n{{url}}',
  require_approval: 'true',
  signup_notice: '',
  pending_message: '',
}

export async function getSettings(): Promise<Settings> {
  const { data, error } = await supabase.from('settings').select('key, value')
  if (error) throw error
  const map: Partial<Settings> = {}
  for (const row of data ?? []) {
    if (row.key in SETTING_DEFAULTS) {
      ;(map as Record<string, string>)[row.key] = row.value
    }
  }
  return { ...SETTING_DEFAULTS, ...map }
}

export async function setSetting(key: keyof Settings, value: string): Promise<void> {
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })
  if (error) throw error
}
