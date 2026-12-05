import { useEffect, useMemo, useState } from 'react'
import { Download, Plus } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { Bars, LineChart, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import {
  age, fd, fx, latestMain, parseRec, sortedPlayers, today,
} from '../lib/calculos'
import { Permissions, TESTS, type TestDef } from '../constantes'
import type { Evaluacion } from '../types'

function EvalRow({
  player,
  test,
  fecha,
  evaluacion,
  writable,
  onSave,
}: {
  player: { id: number; nombre: string; peso: number | null; altura: number | null; nacimiento: string | null }
  test: TestDef
  fecha: string
  evaluacion: Evaluacion | undefined
  writable: boolean
  onSave: (jugadorId: number, valores: Record<string, string | number>) => Promise<void>
}) {
  const [values, setValues] = useState<Record<string, string | number>>(evaluacion?.valores || {})
  useEffect(() => { setValues(evaluacion?.valores || {}) }, [evaluacion?.id, test.id, fecha]) // eslint-disable-line react-hooks/exhaustive-deps
  const rec = parseRec(test, values)

  return (
    <tr>
      <td data-label="Jugador" className="whitespace-nowrap font-semibold">{player.nombre}</td>
      <td data-label="Peso" className="num">{player.peso ?? '—'}</td>
      <td data-label="Altura" className="num">{player.altura ?? '—'}</td>
      {test.campos.map((f) => (
        <td key={f.k} data-label={f.l}>
          <input
            className="input"
            type="text"
            inputMode={(f as { t?: string }).t === 'text' ? 'text' : 'decimal'}
            disabled={!writable}
            value={values[f.k] ?? ''}
            placeholder={(f as { ph?: string }).ph}
            onChange={(e) => setValues((v) => ({ ...v, [f.k]: e.target.value }))}
            onBlur={(e) => void onSave(player.id, { ...values, [f.k]: e.target.value })}
          />
        </td>
      ))}
      {test.calculados.map((c) => (
        <td key={c.k} data-label={c.l} className="num font-bold" style={{ color: 'var(--accent)' }}>{Number.isFinite(rec[c.k]) ? fx(rec[c.k], c.d) : '–'}</td>
      ))}
    </tr>
  )
}

export default function Evaluaciones() {
  const { datos, demo, can, refreshDatos } = useApp()
  const { notify } = useToast()
  const [testId, setTestId] = useState(TESTS[0].id)
  const [fecha, setFecha] = useState(today())
  const [evPid, setEvPid] = useState<number | null>(null)

  const players = useMemo(() => sortedPlayers(datos?.jugadores || []), [datos?.jugadores])
  const test = TESTS.find((t) => t.id === testId) || TESTS[0]

  const dates = useMemo(
    () => [...new Set((datos?.evaluaciones || []).filter((e) => e.test === test.id).map((e) => e.fecha.slice(0, 10)))].sort().reverse(),
    [datos?.evaluaciones, test.id],
  )

  useEffect(() => {
    if (!evPid && players[0]) setEvPid(players[0].id)
  }, [players, evPid])

  if (!datos) return null
  const writable = can(Permissions.ESCRIBIR_EVALUACION) && !demo

  const saveRow = async (jugadorId: number, valores: Record<string, string | number>) => {
    if (!datos.equipo) return
    try {
      await api.post(`/equipos/${datos.equipo.id}/evaluaciones`, { jugadorId, test: test.id, fecha, valores })
      refreshDatos()
    } catch {
      notify('No se pudo guardar la evaluación')
    }
  }

  const latest = latestMain(datos.evaluaciones, test)
  const labels = (test.campos.concat(test.calculados as never[])).map((f) => f.l)
  void labels
  const mainLabel = ((test.campos as { k: string; l: string }[]).concat(test.calculados as { k: string; l: string }[]).find((f) => f.k === test.main) || { l: '' }).l
  const rows = players.filter((p) => latest[p.id]).map((p) => ({ l: p.nombre, v: latest[p.id].v })).sort((a, b) => (test.hi ? b.v - a.v : a.v - b.v))
  const average = rows.length ? rows.reduce((s, r) => s + r.v, 0) / rows.length : NaN
  const dec = (test.calculados.find((c) => c.k === test.main) as { d?: number } | undefined)?.d ?? 1
  const points = datos.evaluaciones
    .filter((e) => e.test === test.id && e.idJugador === evPid)
    .sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
    .map((e) => ({ x: e.fecha, y: parseRec(test, e.valores)[test.main] }))
    .filter((p) => Number.isFinite(p.y))

  const evalFor = (pid: number) => datos.evaluaciones.find((e) => e.idJugador === pid && e.test === test.id && e.fecha.slice(0, 10) === fecha)

  const exportCsv = () => {
    const header = ['Jugador', 'Puesto', 'Edad', 'Peso', 'Altura', ...test.campos.map((f) => f.l), ...test.calculados.map((c) => c.l)]
    const body = players.map((p) => {
      const ev = evalFor(p.id)
      const rec = parseRec(test, ev?.valores)
      return [p.nombre, p.posicion || '', p.nacimiento ? age(p.nacimiento) : '', p.peso ?? '', p.altura ?? '', ...test.campos.map((f) => ev?.valores?.[f.k] ?? ''), ...test.calculados.map((c) => Number.isFinite(rec[c.k]) ? fx(rec[c.k], c.d) : '')]
    })
    const csv = [header, ...body].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${test.id}-${fecha}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Evaluaciones físicas" subtitle="Tests, resultados y evolución individual del plantel." />
      <div className="tabs">
        {TESTS.map((t) => (
          <button key={t.id} type="button" className={`tab ${t.id === test.id ? 'active' : ''}`} onClick={() => setTestId(t.id)}>{t.nombre}</button>
        ))}
      </div>

      {!players.length ? <div className="panel empty-state"><h3>Primero cargá el plantel</h3><p className="muted">Las evaluaciones se cargan por jugador.</p></div> : (
        <>
          <div className="panel">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="muted text-xs">Fecha del test</span>
                <input className="input max-w-[180px]" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                {dates.slice(0, 4).map((d) => <button key={d} type="button" className="btn btn-sm" onClick={() => setFecha(d)}>{fd(d)}</button>)}
              </div>
              <button type="button" className="btn btn-sm" onClick={exportCsv}><Download size={14} /> Exportar</button>
            </div>
            <div className="table-wrap">
              <table className="table table-wide" style={{ minWidth: 720 }}>
                <thead>
                  <tr>
                    <th>Jugador</th><th>Peso</th><th>Altura</th>
                    {test.campos.map((f) => <th key={f.k}>{f.l}{(f as { u?: string }).u ? ` (${(f as { u?: string }).u})` : ''}</th>)}
                    {test.calculados.map((c) => <th key={c.k}>{c.l}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {players.map((p) => (
                    <EvalRow
                      key={`${p.id}-${test.id}-${fecha}`}
                      player={p}
                      test={test}
                      fecha={fecha}
                      evaluacion={evalFor(p.id)}
                      writable={writable}
                      onSave={saveRow}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {writable && <p className="muted mt-2 text-xs">Los cálculos se actualizan al salir del campo. Los valores se guardan automáticamente.</p>}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="panel">
              <h3>Último resultado · {mainLabel}</h3>
              {rows.length ? (
                <>
                  <p className="muted mb-2 text-xs">Promedio del plantel {fx(average, 2)} · {test.hi ? 'mejor' : 'menor'} {rows[0].l} {fx(rows[0].v, dec)}</p>
                  <Bars rows={rows} fmt={(n) => fx(n, dec)} />
                </>
              ) : <p className="muted text-sm">Sin resultados cargados para este test.</p>}
            </div>
            <div className="panel">
              <h3>Evolución individual</h3>
              <select className="select mb-2" value={evPid || ''} onChange={(e) => setEvPid(Number(e.target.value))}>
                {players.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
              <LineChart points={points} decimals={dec} />
              {!points.length && writable && <button type="button" className="btn btn-sm mt-2" onClick={() => setFecha(today())}><Plus size={14} /> Cargar fecha de hoy</button>}
            </div>
          </div>
        </>
      )}
    </>
  )
}
