import type { AppState, CapacityStatus, ClassStatus, Movement } from './types'

/** Utilisation thresholds (fraction of limit) → status. */
export function statusFor(utilisation: number | null): CapacityStatus {
  if (utilisation === null) return 'none'
  if (utilisation > 1) return 'critical'
  if (utilisation >= 0.9) return 'serious'
  if (utilisation >= 0.75) return 'warning'
  return 'good'
}

/** Sum a movement predicate over the ledger. */
function sumVolume(movements: Movement[], classId: string, direction: 'IN' | 'OUT'): number {
  let total = 0
  for (const m of movements) {
    if (m.classId === classId && m.direction === direction) total += m.volume
  }
  return total
}

/** Derive on-hand + utilisation for every enabled class. */
export function computeStatuses(state: AppState): ClassStatus[] {
  return state.classes
    .filter((c) => c.enabled)
    .map((cls) => {
      const totalIn = sumVolume(state.movements, cls.id, 'IN')
      const totalOut = sumVolume(state.movements, cls.id, 'OUT')
      const onHand = totalIn - totalOut
      const utilisation = cls.limit > 0 ? onHand / cls.limit : null
      return { cls, onHand, utilisation, status: statusFor(utilisation), totalIn, totalOut }
    })
}

/** Movements that occurred on the given local calendar date (YYYY-MM-DD). */
export function movementsOnDate(movements: Movement[], isoDate: string): Movement[] {
  return movements
    .filter((m) => toLocalDate(m.timestamp) === isoDate)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
}

/** ISO timestamp → local YYYY-MM-DD. */
export function toLocalDate(iso: string): string {
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const STATUS_LABEL: Record<CapacityStatus, string> = {
  good: 'OK',
  warning: 'High',
  serious: 'Near limit',
  critical: 'Over limit',
  none: 'No limit',
}
