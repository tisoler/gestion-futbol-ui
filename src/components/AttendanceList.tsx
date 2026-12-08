import { CODES, posShort } from '../constantes'
import { activeInj, type AttMap } from '../lib/calculos'
import type { Jugador, Lesion } from '../types'

export function AttendanceLegend() {
  return (
    <div className="legend">
      {Object.entries(CODES).map(([k, v]) => (
        <span className="tag" key={k}>{k} ({v})</span>
      ))}
    </div>
  )
}

export function AttendanceList({
  players,
  att,
  date,
  writable,
  lesions,
  onSet,
  onAll,
  onClear,
}: {
  players: Jugador[]
  att: AttMap
  date: string
  writable: boolean
  lesions: Lesion[]
  onSet: (jugadorId: number, code: string) => void
  onAll?: () => void
  onClear?: () => void
}) {
  const injured = new Set(activeInj(lesions, date).map((i) => i.idJugador))
  const statusOf = (id: number) => att[date]?.[id] || ''
  const counts = { A: 0, J: 0, I: 0, L: 0, '': 0 }
  players.forEach((p) => { counts[statusOf(p.id) as keyof typeof counts]++ })
  return (
    <>
      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <span className="chip chip-ok">A {counts.A}</span>
        <span className="chip chip-warn">J {counts.J}</span>
        <span className="chip chip-bad">I {counts.I}</span>
        <span className="chip chip-info">L {counts.L}</span>
        <span className="muted text-sm">Sin marcar: {counts['']}</span>
        <span className="flex-1" />
        {onAll && <button type="button" className="btn btn-sm" disabled={!writable} onClick={onAll}>Todos presentes</button>}
        {onClear && <button type="button" className="btn btn-sm" disabled={!writable} onClick={onClear}>Limpiar</button>}
      </div>
      {players.map((p) => {
        const current = statusOf(p.id)
        return (
          <div className="att" key={p.id}>
            <b className="muted">{p.numero ?? ''}</b>
            <div className="nm">
              {p.nombre || 'Sin nombre'}{' '}
              <small className="muted">{posShort(p.posicion)}</small>{' '}
              {injured.has(p.id) && <span className="chip chip-info">Lesionado</span>}
            </div>
            <div className="pl">
              {Object.keys(CODES).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`attendance-pill ${code} ${current === code ? 'on' : ''}`}
                  disabled={!writable}
                  onClick={() => onSet(p.id, code)}
                  title={CODES[code]}
                  aria-pressed={current === code}
                  aria-label={`${CODES[code]} para ${p.nombre}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </>
  )
}
