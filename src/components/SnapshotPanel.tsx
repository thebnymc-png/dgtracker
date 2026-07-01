import { useMemo, useState } from 'react'
import type { AppState } from '../types'
import { classLabel } from '../dgClasses'
import { computeStatuses, movementsOnDate, STATUS_LABEL } from '../logic'
import { fmtDate, fmtPercent, fmtVolume, todayISODate } from '../format'
import { generateSnapshotPDF } from '../pdf'

export function SnapshotPanel({ state }: { state: AppState }) {
  const [date, setDate] = useState(todayISODate())
  const statuses = useMemo(() => computeStatuses(state), [state])
  const dayMovements = useMemo(
    () => movementsOnDate(state.movements, date),
    [state.movements, date],
  )
  const byId = useMemo(() => new Map(state.classes.map((c) => [c.id, c])), [state.classes])

  return (
    <section>
      <div className="card pad mb">
        <div className="section-head">
          <h2>Daily snapshot</h2>
          <span className="hint">Capture the day's DG status as a printable PDF.</span>
        </div>
        <div className="row-between">
          <label className="field" style={{ maxWidth: 220 }}>
            Snapshot date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <button className="btn primary" onClick={() => generateSnapshotPDF(state, date)}>
            ⬇ Download PDF
          </button>
        </div>
      </div>

      <div className="card mb">
        <div className="pad">
          <h2 style={{ fontSize: 16 }}>Capacity — {fmtDate(date)}</h2>
          <p className="hint" style={{ marginTop: 4 }}>
            On-hand reflects all movements up to now (current stock), shown against manifest limits.
          </p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>Division</th>
                <th className="num">On hand</th>
                <th className="num">Limit</th>
                <th className="num">Utilisation</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {statuses.map((s) => (
                <tr key={s.cls.id}>
                  <td>{classLabel(s.cls.id)}</td>
                  <td>{s.cls.name}</td>
                  <td className="num">{fmtVolume(s.onHand, s.cls.unit)}</td>
                  <td className="num">
                    {s.cls.limit > 0 ? fmtVolume(s.cls.limit, s.cls.unit) : '—'}
                  </td>
                  <td className="num">{fmtPercent(s.utilisation)}</td>
                  <td>
                    <span className={`status-pill ${s.status}`}>
                      <span className={`dot ${s.status}`} />
                      {STATUS_LABEL[s.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="pad">
          <h2 style={{ fontSize: 16 }}>Movements on this day ({dayMovements.length})</h2>
        </div>
        {dayMovements.length === 0 ? (
          <div className="empty">No movements were logged on {fmtDate(date)}.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Class</th>
                  <th>Dir</th>
                  <th className="num">Volume</th>
                  <th>Reference</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {dayMovements.map((m) => {
                  const cls = byId.get(m.classId)
                  return (
                    <tr key={m.id}>
                      <td>
                        {new Date(m.timestamp).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td>{classLabel(m.classId)}</td>
                      <td>
                        <span className={`dir ${m.direction}`}>{m.direction}</span>
                      </td>
                      <td className="num">{fmtVolume(m.volume, cls?.unit ?? 'L')}</td>
                      <td>{m.reference || '—'}</td>
                      <td>{m.notes || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
