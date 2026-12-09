export type ActionState = { ok: boolean; message: string } | null

export function field(formData: FormData, name: string, max: number) {
  const value = formData.get(name)
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

export function intField(formData: FormData, name: string) {
  const raw = formData.get(name)
  if (typeof raw !== 'string' || !/^-?\d+$/.test(raw.trim())) return null
  const value = Number(raw.trim())
  return Number.isSafeInteger(value) ? value : null
}

export function optionalUrl(value: string) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : undefined
  } catch {
    return undefined
  }
}
