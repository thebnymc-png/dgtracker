import type { DGClass } from './types'

/**
 * Standard ADG / UN dangerous goods classes and divisions. Limits default to 0
 * ("no limit set") and can be edited in Settings. The two classes called out
 * in the original brief (Class 8 and Class 6.1) ship with example limits and
 * are enabled so the dashboard is useful on first load.
 */
export const DEFAULT_CLASSES: DGClass[] = [
  { id: '1', name: 'Explosives', limit: 0, unit: 'kg', enabled: false },
  { id: '2.1', name: 'Flammable gases', limit: 0, unit: 'L', enabled: false },
  { id: '2.2', name: 'Non-flammable, non-toxic gases', limit: 0, unit: 'L', enabled: false },
  { id: '2.3', name: 'Toxic gases', limit: 0, unit: 'L', enabled: false },
  { id: '3', name: 'Flammable liquids', limit: 0, unit: 'L', enabled: true },
  { id: '4.1', name: 'Flammable solids', limit: 0, unit: 'kg', enabled: false },
  { id: '4.2', name: 'Spontaneously combustible', limit: 0, unit: 'kg', enabled: false },
  { id: '4.3', name: 'Dangerous when wet', limit: 0, unit: 'kg', enabled: false },
  { id: '5.1', name: 'Oxidising agents', limit: 0, unit: 'L', enabled: true },
  { id: '5.2', name: 'Organic peroxides', limit: 0, unit: 'L', enabled: false },
  { id: '6.1', name: 'Toxic substances', limit: 50000, unit: 'L', enabled: true },
  { id: '6.2', name: 'Infectious substances', limit: 0, unit: 'kg', enabled: false },
  { id: '7', name: 'Radioactive material', limit: 0, unit: 'kg', enabled: false },
  { id: '8', name: 'Corrosives', limit: 100000, unit: 'L', enabled: true },
  { id: '9', name: 'Miscellaneous', limit: 0, unit: 'L', enabled: true },
]

/** Display label like "Class 8" / "Class 6.1". */
export function classLabel(id: string): string {
  return `Class ${id}`
}
