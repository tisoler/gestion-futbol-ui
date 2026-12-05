import { Loader2 } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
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
  size = 320,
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
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" style={{ maxWidth: size }} role="img" aria-label="Perfil de capacidades">
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon
          key={r}
          points={axes.map((_, i) => pt(i, R * r).map((v) => v.toFixed(1)).join(',')).join(' ')}
          fill="none"
          stroke="var(--chart-grid)"
          strokeWidth={1}
        />
      ))}
      {axes.map((_, i) => {
        const q = pt(i, R)
        return <line key={i} x1={cx} y1={cy} x2={q[0]} y2={q[1]} stroke="var(--chart-grid)" strokeWidth={1} />
      })}
      {series.map((s, si) => {
        const pts = s.vals.map((v, i) => pt(i, (R * Math.max(0, Math.min(10, Number.isFinite(v) ? v : 0))) / 10))
        return (
          <polygon
            key={si}
            points={pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}
            fill={s.color}
            fillOpacity={si === 0 ? 0.2 : 0.1}
            stroke={s.color}
            strokeWidth={2}
          />
        )
      })}
      {axes.map((a, i) => {
        const q = pt(i, R + 20)
        const anchor = q[0] < cx - 8 ? 'end' : q[0] > cx + 8 ? 'start' : 'middle'
        const v = series[0]?.vals[i]
        return (
          <text key={a} x={q[0]} y={q[1] + 4} textAnchor={anchor} fontSize={11} fontWeight={600} fill="var(--surface-fg)">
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
  const pos = [
    ['Arquero', 8, 40],
    ['Defensor central', 26, 40],
    ['Lateral derecho', 30, 66],
    ['Lateral izquierdo', 30, 14],
    ['Volante central', 50, 40],
    ['Volante derecho', 58, 64],
    ['Volante izquierdo', 58, 16],
    ['Volante ofensivo', 72, 40],
    ['Extremo derecho', 84, 66],
    ['Extremo izquierdo', 84, 14],
    ['Delantero', 98, 40],
  ].find((p) => p[0] === position) as [string, number, number] | undefined
  return (
    <svg viewBox="0 0 120 100" className="pitch h-auto w-full max-w-[230px]" role="img" aria-label={`Posición ${position || 'sin definir'}`}>
      <rect x="2" y="2" width="116" height="96" rx="2" fill="none" stroke="var(--surface-muted)" strokeWidth="0.7" />
      <line x1="60" y1="2" x2="60" y2="98" stroke="var(--surface-muted)" strokeWidth="0.6" />
      <circle cx="60" cy="50" r="11" fill="none" stroke="var(--surface-muted)" strokeWidth="0.6" />
      <rect x="2" y="28" width="16" height="44" fill="none" stroke="var(--surface-muted)" strokeWidth="0.6" />
      <rect x="102" y="28" width="16" height="44" fill="none" stroke="var(--surface-muted)" strokeWidth="0.6" />
      {pos && <circle cx={pos[2]} cy={pos[1]} r="4.4" fill="var(--accent)" stroke="#000" strokeWidth="1" />}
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
