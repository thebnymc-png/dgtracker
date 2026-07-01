import { useState } from 'react'
import type { DGClass, Direction, Movement } from '../types'
import { classLabel } from '../dgClasses'

export function MovementForm({
  classes,
  onAdd,
}: {
  classes: DGClass[]
  onAdd: (m: Movement) => void
}) {
  const enabled = classes.filter((c) => c.enabled)
  const [classId, setClassId] = useState(enabled[0]?.id ?? '')
  const [direction, setDirection] = useState<Direction>('IN')
  const [volume, setVolume] = useState('')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')

  const selected = classes.find((c) => c.id === classId)
  const vol = Number(volume)
  const valid = classId && Number.isFinite(vol) && vol > 0

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    onAdd({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      classId,
      direction,
      volume: vol,
      reference: reference.trim(),
      notes: notes.trim(),
    })
    setVolume('')
    setReference('')
    setNotes('')
  }

  if (enabled.length === 0) {
    return (
      <div className="card pad empty mb">
        Enable at least one DG class in <strong>Settings</strong> before logging movements.
      </div>
    )
  }

  return (
    <form className="card pad mb" onSubmit={submit}>
      <div className="section-head">
        <h2>Log a movement</h2>
        <span className="hint">Record goods coming in or going out.</span>
      </div>
      <div className="form-grid">
        <label className="field">
          Direction
          <div className="seg" role="group" aria-label="Direction">
            <button
              type="button"
              className={direction === 'IN' ? 'on-in' : ''}
              onClick={() => setDirection('IN')}
            >
              In
            </button>
            <button
              type="button"
              className={direction === 'OUT' ? 'on-out' : ''}
              onClick={() => setDirection('OUT')}
            >
              Out
            </button>
          </div>
        </label>

        <label className="field">
          DG class
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            {enabled.map((c) => (
              <option key={c.id} value={c.id}>
                {classLabel(c.id)} — {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Volume ({selected?.unit ?? 'L'})
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="0"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
          />
        </label>

        <label className="field">
          Reference
          <input
            type="text"
            placeholder="UN no. / product / order"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </label>

        <label className="field">
          Notes
          <input
            type="text"
            placeholder="Optional"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <button type="submit" className="btn primary" disabled={!valid}>
          Add movement
        </button>
      </div>
    </form>
  )
}
