import type { Unit } from './types'

const numberFmt = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

export function fmtNumber(n: number): string {
  return numberFmt.format(n)
}

export function fmtVolume(n: number, unit: Unit): string {
  return `${numberFmt.format(n)} ${unit}`
}

export function fmtPercent(fraction: number | null): string {
  if (fraction === null) return '—'
  return `${Math.round(fraction * 100)}%`
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/** Today's date as local YYYY-MM-DD, suitable for <input type="date">. */
export function todayISODate(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
