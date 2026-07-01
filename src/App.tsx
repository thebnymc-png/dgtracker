import { useEffect, useMemo, useState } from 'react'
import type { AppState, Movement } from './types'
import { loadState, saveState } from './storage'
import { computeStatuses } from './logic'
import { Dashboard } from './components/Dashboard'
import { MovementForm } from './components/MovementForm'
import { MovementsTable } from './components/MovementsTable'
import { Settings } from './components/Settings'
import { SnapshotPanel } from './components/SnapshotPanel'

type Tab = 'dashboard' | 'movements' | 'snapshot' | 'settings'

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'movements', label: 'Movements' },
  { id: 'snapshot', label: 'Daily Snapshot' },
  { id: 'settings', label: 'Settings' },
]

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState())
  const [tab, setTab] = useState<Tab>('dashboard')

  // Persist on every change.
  useEffect(() => {
    saveState(state)
  }, [state])

  const statuses = useMemo(() => computeStatuses(state), [state])

  function addMovement(m: Movement) {
    setState((s) => ({ ...s, movements: [m, ...s.movements] }))
  }

  function deleteMovement(id: string) {
    setState((s) => ({ ...s, movements: s.movements.filter((m) => m.id !== id) }))
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">DG</div>
          <div>
            <h1>DG Warehouse Tracker</h1>
            <div className="sub">{state.warehouseName}</div>
          </div>
        </div>
      </header>

      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'dashboard' && <Dashboard statuses={statuses} />}

      {tab === 'movements' && (
        <>
          <MovementForm classes={state.classes} onAdd={addMovement} />
          <MovementsTable
            classes={state.classes}
            movements={state.movements}
            onDelete={deleteMovement}
          />
        </>
      )}

      {tab === 'snapshot' && <SnapshotPanel state={state} />}

      {tab === 'settings' && <Settings state={state} onChange={setState} />}

      <p className="foot-note">
        Data is stored locally in this browser. Use Settings → Export to back up or move it between
        devices.
      </p>
    </div>
  )
}
