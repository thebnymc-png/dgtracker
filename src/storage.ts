import type { AppState } from './types'
import { DEFAULT_CLASSES } from './dgClasses'

const STORAGE_KEY = 'dg-warehouse-tracker/state'
const SCHEMA_VERSION = 1

export function defaultState(): AppState {
  return {
    version: SCHEMA_VERSION,
    warehouseName: 'Warehouse',
    // Clone so the module-level default array is never mutated.
    classes: DEFAULT_CLASSES.map((c) => ({ ...c })),
    movements: [],
  }
}

/** Load persisted state, falling back to defaults on missing/corrupt data. */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return normalise(parsed)
  } catch (err) {
    console.warn('Failed to load saved state, using defaults.', err)
    return defaultState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    console.error('Failed to save state.', err)
  }
}

/** Coerce arbitrary parsed JSON into a valid AppState, dropping bad records. */
export function normalise(input: unknown): AppState {
  const base = defaultState()
  if (!input || typeof input !== 'object') return base
  const obj = input as Record<string, unknown>

  const warehouseName =
    typeof obj.warehouseName === 'string' && obj.warehouseName.trim()
      ? obj.warehouseName
      : base.warehouseName

  const classes = Array.isArray(obj.classes)
    ? obj.classes
        .filter((c): c is Record<string, unknown> => !!c && typeof c === 'object')
        .map((c) => ({
          id: String(c.id ?? ''),
          name: String(c.name ?? ''),
          limit: Number.isFinite(Number(c.limit)) ? Math.max(0, Number(c.limit)) : 0,
          unit: c.unit === 'kg' ? ('kg' as const) : ('L' as const),
          enabled: Boolean(c.enabled),
        }))
        .filter((c) => c.id)
    : base.classes

  const movements = Array.isArray(obj.movements)
    ? obj.movements
        .filter((m): m is Record<string, unknown> => !!m && typeof m === 'object')
        .map((m) => ({
          id: String(m.id ?? crypto.randomUUID()),
          timestamp: typeof m.timestamp === 'string' ? m.timestamp : new Date().toISOString(),
          classId: String(m.classId ?? ''),
          direction: m.direction === 'OUT' ? ('OUT' as const) : ('IN' as const),
          volume: Number.isFinite(Number(m.volume)) ? Math.abs(Number(m.volume)) : 0,
          reference: String(m.reference ?? ''),
          notes: String(m.notes ?? ''),
        }))
        .filter((m) => m.classId)
    : base.movements

  return { version: SCHEMA_VERSION, warehouseName, classes, movements }
}

export function exportJSON(state: AppState): string {
  return JSON.stringify(state, null, 2)
}
