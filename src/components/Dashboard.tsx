import type { ClassStatus } from '../types'
import { classLabel } from '../dgClasses'
import { STATUS_LABEL } from '../logic'
import { fmtNumber, fmtPercent, fmtVolume } from '../format'

export function Dashboard({ statuses }: { statuses: ClassStatus[] }) {
  const tracked = statuses.length
  const overLimit = statuses.filter((s) => s.status === 'critical').length
  const nearLimit = statuses.filter((s) => s.status === 'serious' || s.status === 'warning').length
  const totalOnHand = statuses.reduce((a, s) => a + Math.max(0, s.onHand), 0)

  return (
    <section>
      <div className="summary">
        <div className="stat">
          <div className="label">Classes tracked</div>
          <div className="num">{tracked}</div>
        </div>
        <div className="stat">
          <div className="label">Total on hand</div>
          <div className="num">{fmtNumber(totalOnHand)}</div>
        </div>
        <div className="stat">
          <div className="label">Near limit</div>
          <div className={`num${nearLimit ? ' alert' : ''}`}>{nearLimit}</div>
        </div>
        <div className="stat">
          <div className="label">Over limit</div>
          <div className={`num${overLimit ? ' alert' : ''}`}>{overLimit}</div>
        </div>
      </div>

      {tracked === 0 ? (
        <div className="card pad empty">
          No classes enabled yet. Go to <strong>Settings</strong> to enable the DG classes your
          warehouse handles and set their manifest limits.
        </div>
      ) : (
        <div className="grid">
          {statuses.map((s) => (
            <MeterCard key={s.cls.id} s={s} />
          ))}
        </div>
      )}
    </section>
  )
}

function MeterCard({ s }: { s: ClassStatus }) {
  const pct = s.utilisation === null ? 0 : Math.min(s.utilisation, 1) * 100
  const over = s.utilisation !== null && s.utilisation > 1

  return (
    <div className="card meter-card">
      <div className="mc-top">
        <div>
          <span className="class-chip">{classLabel(s.cls.id)}</span>
          <div className="mc-name">{s.cls.name}</div>
        </div>
        <span className={`status-pill ${s.status}`}>
          <span className={`dot ${s.status}`} />
          {STATUS_LABEL[s.status]}
        </span>
      </div>

      <div className="mc-value">
        <span className="big">{fmtNumber(s.onHand)}</span>
        <span className="of">
          {s.cls.limit > 0 ? `of ${fmtVolume(s.cls.limit, s.cls.unit)}` : s.cls.unit}
        </span>
      </div>

      <div
        className="meter"
        role="meter"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${classLabel(s.cls.id)} capacity utilisation`}
      >
        <div className={`fill ${s.status === 'none' ? 'good' : s.status}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="mc-foot">
        <span className="hint">
          In {fmtNumber(s.totalIn)} · Out {fmtNumber(s.totalOut)}
        </span>
        <span className="util-num">
          {s.utilisation === null ? 'No limit' : fmtPercent(s.utilisation)}
          {over ? ' — over' : ''}
        </span>
      </div>
    </div>
  )
}
