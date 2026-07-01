import { useMemo, useState } from 'react'
import type { DGClass, Movement } from '../types'
import { classLabel } from '../dgClasses'
import { fmtDateTime, fmtVolume } from '../format'

export function MovementsTable({
  classes,
  movements,
  onDelete,
}: {
  classes: DGClass[]
  movements: Movement[]
  onDelete: (id: string) => void
}) {
  const [classFilter, setClassFilter] = useState('')
  const [dirFilter, setDirFilter] = useState('')
  const byId = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes])

  const filtered = movements.filter(
    (m) => (!classFilter || m.classId === classFilter) && (!dirFilter || m.direction === dirFilter),
  )

  return (
    <section className="card">
      <div className="pad">
        <div className="row-between">
          <h2>Movement history</h2>
          <div className="filters">
            <label className="field">
              Class
              <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                <option value="">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {classLabel(c.id)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Direction
              <select value={dirFilter} onChange={(e) => setDirFilter(e.target.value)}>
                <option value="">In &amp; Out</option>
                <option value="IN">In</option>
                <option value="OUT">Out</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          {movements.length === 0
            ? 'No movements logged yet.'
            : 'No movements match the current filters.'}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Class</th>
                <th>Dir</th>
                <th className="num">Volume</th>
                <th>Reference</th>
                <th>Notes</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const cls = byId.get(m.classId)
                return (
                  <tr key={m.id}>
                    <td>{fmtDateTime(m.timestamp)}</td>
                    <td>{classLabel(m.classId)}</td>
                    <td>
                      <span className={`dir ${m.direction}`}>{m.direction}</span>
                    </td>
                    <td className="num">{fmtVolume(m.volume, cls?.unit ?? 'L')}</td>
                    <td>{m.reference || '—'}</td>
                    <td>{m.notes || '—'}</td>
                    <td className="num">
                      <button
                        className="icon-btn"
                        title="Delete movement"
                        aria-label="Delete movement"
                        onClick={() => onDelete(m.id)}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
