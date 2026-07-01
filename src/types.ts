export type Unit = 'L' | 'kg'
export type Direction = 'IN' | 'OUT'

/** A dangerous goods class/division and its warehouse manifest limit. */
export interface DGClass {
  /** Stable identifier, e.g. "8" or "6.1". */
  id: string
  /** Human label for the division, e.g. "Corrosives". */
  name: string
  /** Manifest capacity limit in `unit`. 0 means "no limit set" (track only). */
  limit: number
  /** Measurement unit for this class. */
  unit: Unit
  /** Whether this class is shown on the dashboard / available for movements. */
  enabled: boolean
}

/** A single stock movement — goods coming in or going out. */
export interface Movement {
  id: string
  /** ISO 8601 timestamp of when the movement occurred. */
  timestamp: string
  /** References DGClass.id. */
  classId: string
  direction: Direction
  /** Quantity moved, in the class's unit. Always positive. */
  volume: number
  /** Optional product name, UN number, or order reference. */
  reference: string
  /** Optional free-text note. */
  notes: string
}

export interface AppState {
  /** Schema version, for future migrations. */
  version: number
  warehouseName: string
  classes: DGClass[]
  movements: Movement[]
}

export type CapacityStatus = 'good' | 'warning' | 'serious' | 'critical' | 'none'

/** Derived on-hand + utilisation view for one class. */
export interface ClassStatus {
  cls: DGClass
  onHand: number
  utilisation: number | null // null when no limit set
  status: CapacityStatus
  totalIn: number
  totalOut: number
}
