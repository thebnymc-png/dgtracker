import { useRef } from 'react'
import type { AppState, DGClass, Unit } from '../types'
import { classLabel } from '../dgClasses'
import { defaultState, exportJSON, normalise } from '../storage'

export function Settings({
  state,
  onChange,
}: {
  state: AppState
  onChange: (s: AppState) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  function updateClass(id: string, patch: Partial<DGClass>) {
    onChange({
      ...state,
      classes: state.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })
  }

  function download() {
    const blob = new Blob([exportJSON(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dg-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        onChange(normalise(parsed))
      } catch {
        alert('That file could not be read as a valid backup.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function resetAll() {
    if (confirm('Reset all classes, limits and movements to defaults? This cannot be undone.')) {
      onChange(defaultState())
    }
  }

  function clearMovements() {
    if (confirm('Delete all logged movements? Class limits are kept. This cannot be undone.')) {
      onChange({ ...state, movements: [] })
    }
  }

  return (
    <section>
      <div className="card pad mb">
        <div className="section-head">
          <h2>Warehouse</h2>
        </div>
        <label className="field" style={{ maxWidth: 360 }}>
          Warehouse name
          <input
            type="text"
            value={state.warehouseName}
            onChange={(e) => onChange({ ...state, warehouseName: e.target.value })}
          />
        </label>
      </div>

      <div className="card pad mb">
        <div className="section-head">
          <h2>DG classes &amp; manifest limits</h2>
          <span className="hint">
            Enable the classes you handle and set each limit. A limit of 0 tracks volume without a
            cap.
          </span>
        </div>

        <div className="settings-list">
          <div className="cls-row head">
            <span>On</span>
            <span>Class</span>
            <span className="hide-sm">Limit</span>
            <span className="hide-sm">Unit</span>
            <span />
          </div>
          {state.classes.map((c) => (
            <div className="cls-row" key={c.id}>
              <input
                type="checkbox"
                checked={c.enabled}
                aria-label={`Enable ${classLabel(c.id)}`}
                style={{ width: 18, height: 18 }}
                onChange={(e) => updateClass(c.id, { enabled: e.target.checked })}
              />
              <div>
                <strong>{classLabel(c.id)}</strong>
                <div className="hint">{c.name}</div>
              </div>
              <input
                className="hide-sm"
                type="number"
                min="0"
                step="any"
                value={c.limit || ''}
                placeholder="0"
                onChange={(e) => updateClass(c.id, { limit: Math.max(0, Number(e.target.value)) })}
              />
              <select
                className="hide-sm"
                value={c.unit}
                aria-label={`Unit for ${classLabel(c.id)}`}
                onChange={(e) => updateClass(c.id, { unit: e.target.value as Unit })}
              >
                <option value="L">L</option>
                <option value="kg">kg</option>
              </select>
              <span />
            </div>
          ))}
        </div>
      </div>

      <div className="card pad mb">
        <div className="section-head">
          <h2>Backup &amp; data</h2>
        </div>
        <p className="callout mb">
          All data lives in this browser only (no server, no sign-in). Export a backup file to keep
          it safe or load it on another machine.
        </p>
        <div className="btn-row">
          <button className="btn" onClick={download}>
            ⬇ Export backup (JSON)
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            ⬆ Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={onImport}
          />
          <button className="btn danger" onClick={clearMovements}>
            Clear movements
          </button>
          <button className="btn danger" onClick={resetAll}>
            Reset everything
          </button>
        </div>
      </div>
    </section>
  )
}
