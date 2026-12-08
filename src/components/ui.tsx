import { Loader2 } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { POS, type LineupSlot } from '../constantes'
import { fx } from '../lib/calculos'

export function Spinner({ label = 'Cargando...' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3" style={{ color: 'var(--surface-muted)' }}>
      <Loader2 className="size-8 animate-spin" style={{ color: 'var(--accent)' }} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="panel empty-state">
      <h3>{title}</h3>
      <p className="muted mx-auto max-w-[54ch] text-sm">{text}</p>
      {children && <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  )
}

export function Bars({
  rows,
  max,
  fmt = (n) => fx(n, 1),
  suffix = '',
  empty = 'Sin datos.',
  className = '',
}: {
  rows: { l: string; v: number }[]
  max?: number
  fmt?: (n: number) => string
  suffix?: string
  empty?: string
  className?: string
}) {
  if (!rows.length) return <p className="muted text-sm">{empty}</p>
  const top = max || Math.max(1e-9, ...rows.map((r) => r.v))
  return (
    <div className={className}>
      {rows.map((r, i) => (
        <div className="bar-row" key={`${r.l}-${i}`}>
          <span title={r.l}>{r.l}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, (r.v / top) * 100))}%` }} />
          </div>
          <b>{fmt(r.v)}{suffix}</b>
        </div>
      ))}
    </div>
  )
}

export interface Point {
  x: string
  y: number
}

export function LineChart({
  points,
  decimals = 0,
  xLabel,
  fixed,
  height = 210,
}: {
  points: Point[]
  decimals?: number
  xLabel?: (x: string) => string
  fixed?: [number, number]
  height?: number
}) {
  if (!points.length) return <p className="muted text-sm">Cargá al menos un resultado para ver la evolución.</p>
  const W = 560
  const H = height
  const L = 46
  const R = 16
  const T = 16
  const B = 30
  const ys = points.map((p) => p.y)
  let mn = Math.min(...ys)
  let mx = Math.max(...ys)
  if (fixed) {
    mn = fixed[0]
    mx = fixed[1]
  } else {
    if (mn === mx) {
      mn -= 1
      mx += 1
    }
    const pad = (mx - mn) * 0.15
    mn -= pad
    mx += pad
  }
  const ticks = fixed ? 5 : 4
  const X = (i: number) => (points.length === 1 ? (L + W - R) / 2 : L + ((W - L - R) * i) / (points.length - 1))
  const Y = (v: number) => T + (H - T - B) * (1 - (v - mn) / (mx - mn))
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ')
  const area = `${path} L${X(points.length - 1).toFixed(1)},${H - B} L${X(0).toFixed(1)},${H - B} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Gráfico de evolución">
      {Array.from({ length: ticks }).map((_, i) => {
        const v = mn + ((mx - mn) * i) / (ticks - 1)
        const y = Y(v)
        return (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={L - 6} y={y + 3} textAnchor="end" fontSize={10} fill="var(--surface-muted)">
              {fx(v, decimals)}
            </text>
          </g>
        )
      })}
      <path d={area} fill="var(--accent-soft)" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={`${p.x}-${i}`}>
          <circle cx={X(i)} cy={Y(p.y)} r={3.4} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.2} />
          {(i === 0 || i === points.length - 1 || points.length <= 8) && (
            <text x={X(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} fontSize={10} fill="var(--surface-muted)">
              {xLabel ? xLabel(p.x) : p.x}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

export function RadarChart({
  axes,
  series,
  size = 500,
}: {
  axes: string[]
  series: { vals: number[]; color: string }[]
  size?: number
}) {
  const W = 520
  const H = 320
  const cx = 260
  const cy = 162
  const R = 100
  const n = axes.length
  const ang = (i: number) => ((-90 + (360 * i) / n) * Math.PI) / 180
  const pt = (i: number, r: number) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: size }} role="img" aria-label="Perfil del jugador">
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon
          key={r}
          points={axes.map((_, i) => pt(i, R * r).map((v) => v.toFixed(1)).join(',')).join(' ')}
          fill={r === 1 ? 'color-mix(in srgb, var(--surface-fg) 4%, transparent)' : 'none'}
          stroke="var(--chart-grid)"
          strokeWidth={r === 1 ? 1.4 : 1}
        />
      ))}
      {axes.map((_, i) => {
        const q = pt(i, R)
        return <line key={i} x1={cx} y1={cy} x2={q[0]} y2={q[1]} stroke="var(--chart-grid)" strokeWidth={1} />
      })}
      {series.map((s, si) => {
        const pts = s.vals.map((v, i) => pt(i, (R * Math.max(0, Math.min(10, Number.isFinite(v) ? v : 0))) / 10))
        return (
          <g key={si}>
            <polygon
              points={pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}
              fill={s.color}
              fillOpacity={0.26}
              stroke={s.color}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={3.6} fill={s.color} stroke="#000" strokeWidth={0.8} />
            ))}
          </g>
        )
      })}
      {axes.map((a, i) => {
        const q = pt(i, R + 18)
        const anchor = q[0] < cx - 8 ? 'end' : q[0] > cx + 8 ? 'start' : 'middle'
        const v = series[0]?.vals[i]
        return (
          <text key={a} x={q[0]} y={q[1] + 4} textAnchor={anchor} fontSize={13} fontWeight={600} fill="var(--surface-fg)">
            {a}{Number.isFinite(v) ? ` ${fx(v, 1)}` : ''}
          </text>
        )
      })}
    </svg>
  )
}

export function Ring({ value, max, label, text }: { value: number; max: number; label: string; text: string }) {
  const R = 34
  const C = 2 * Math.PI * R
  const q = Number.isFinite(value) ? Math.max(0, Math.min(1, value / max)) : 0
  return (
    <div className="flex flex-col items-center">
      <svg width={92} height={92} viewBox="0 0 92 92" aria-hidden>
        <circle cx={46} cy={46} r={R} fill="none" stroke="var(--line)" strokeWidth={8} />
        <circle
          cx={46}
          cy={46}
          r={R}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${C * q} ${C}`}
          transform="rotate(-90 46 46)"
        />
        <text x={46} y={50} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--surface-fg)">
          {text}
        </text>
      </svg>
      <small className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--surface-muted)' }}>{label}</small>
    </div>
  )
}

export function Pitch({ position }: { position?: string | null }) {
  const pos = POS.find((p) => p[0] === position)
  const field = { stroke: '#cfd8d2', strokeWidth: 0.8, fill: 'none' }
  return (
    <svg viewBox="0 0 120 80" className="pitch h-auto w-full max-w-[230px]" role="img" aria-label={position || 'Sin posición'}>
      <rect x="1" y="1" width="118" height="78" fill="#1b1112" stroke="#cfd8d2" strokeWidth=".8" />
      <line x1="60" y1="1" x2="60" y2="79" {...field} />
      <circle cx="60" cy="40" r="9" {...field} />
      <rect x="1" y="22" width="16" height="36" {...field} />
      <rect x="103" y="22" width="16" height="36" {...field} />
      <rect x="1" y="32" width="5" height="16" {...field} />
      <rect x="114" y="32" width="5" height="16" {...field} />
      {pos && <circle cx={pos[3]} cy={pos[4]} r="4.4" fill="var(--accent)" stroke="#000" strokeWidth="1" />}
    </svg>
  )
}

export function LineupPitch({
  slots,
  selected,
  players,
}: {
  slots: LineupSlot[]
  selected: Record<string, number | null>
  players: { id: number; nombre: string; numero: number | null }[]
}) {
  const st = { fill: 'none', stroke: 'rgba(255,255,255,.5)', strokeWidth: 0.6 }
  return (
    <svg className="lsvg h-auto w-full" viewBox="0 0 120 80" role="img" aria-label="Alineación inicial">
      <rect x="1" y="1" width="118" height="78" rx="3" fill="#1b1112" stroke="rgba(255,255,255,.5)" strokeWidth="0.7" />
      <line x1="60" y1="1" x2="60" y2="79" {...st} />
      <circle cx="60" cy="40" r="9" {...st} />
      <rect x="1" y="22" width="16" height="36" {...st} />
      <rect x="103" y="22" width="16" height="36" {...st} />
      {slots.map((slot, i) => {
        const player = players.find((p) => p.id === selected[String(i)])
        if (!player) {
          return (
            <g key={i}>
              <circle cx={slot.x} cy={slot.y} r="5" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.5)" strokeWidth="0.7" strokeDasharray="1.6 1.2" />
              <text x={slot.x} y={slot.y + 1.4} textAnchor="middle" fill="rgba(255,255,255,.6)" fontSize="4" fontWeight="600">{i + 1}</text>
            </g>
          )
        }
        const surname = (player.nombre || '').trim().split(/\s+/).slice(-1)[0] || ''
        return (
          <g key={i}>
            <circle cx={slot.x} cy={slot.y} r="5" fill="var(--accent)" stroke="#fff" strokeWidth="0.9" />
            <text x={slot.x} y={slot.y + 1.7} textAnchor="middle" fill="#fff" fontSize="4.6" fontWeight="700">{player.numero || ''}</text>
            <text x={slot.x} y={slot.y + 9.4} textAnchor="middle" fill="#fff" fontSize="3.3" fontWeight="600">{surname}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="tag">{label}</span>
      {children}
    </label>
  )
}

export function StatPill({ value, tone = 'accent', children }: { value: string; tone?: string; children?: ReactNode }) {
  const cls = tone === 'ok' ? 'chip-ok' : tone === 'warn' ? 'chip-warn' : tone === 'bad' ? 'chip-bad' : tone === 'info' ? 'chip-info' : 'chip-accent'
  return <span className={`chip ${cls}`}>{value}{children}</span>
}

export const sectionStyle: CSSProperties = { marginTop: '0.9rem' }
