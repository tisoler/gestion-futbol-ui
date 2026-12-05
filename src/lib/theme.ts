import type { CSSProperties } from 'react'
import type { ClubPalette } from '../types'

const clamp = (n: number, min = 0, max = 255) => Math.min(max, Math.max(min, n))

export function hexToRgb(hex: string): [number, number, number] {
  let h = (hex || '#000000').replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (!Number.isFinite(n)) return [0, 0, 0]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => clamp(Math.round(v)).toString(16).padStart(2, '0')).join('')}`
}

export function mix(a: string, b: string, amount: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const t = Math.min(1, Math.max(0, amount))
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const light = Math.max(l1, l2)
  const dark = Math.min(l1, l2)
  return (light + 0.05) / (dark + 0.05)
}

export function readableText(bg: string): '#0b0b0b' | '#ffffff' {
  return contrastRatio(bg, '#0b0b0b') >= contrastRatio(bg, '#ffffff') ? '#0b0b0b' : '#ffffff'
}

export function contrastLabel(bg: string): {
  text: string
  ratio: number
  level: 'AAA' | 'AA' | 'AA Large' | 'Bajo'
} {
  const text = readableText(bg)
  const ratio = contrastRatio(bg, text)
  const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Bajo'
  return { text: text === '#0b0b0b' ? 'Texto oscuro' : 'Texto claro', ratio, level }
}

export function isDark(hex: string): boolean {
  return relativeLuminance(hex) < 0.42
}

export interface PaletteTokens {
  dark: boolean
  surface: string
  surfaceFg: string
  surfaceMuted: string
  panel: string
  panel2: string
  line: string
  inputBg: string
  inputBorder: string
  accent: string
  accentFg: string
  accentSoft: string
  sidebar: string
  sidebarFg: string
  sidebarMuted: string
  sidebarActive: string
  sidebarActiveFg: string
  sidebarHover: string
  sidebarBorder: string
  chartGrid: string
}

export function buildTokens(palette: ClubPalette): PaletteTokens {
  const primary = palette.primary || '#1b7f4b'
  const secondary = palette.secondary || '#0b0b0b'
  const surface = palette.surface || '#ffffff'
  const dark = isDark(surface)
  const surfaceFg = readableText(surface)
  const panel = mix(surface, dark ? '#ffffff' : '#000000', dark ? 0.07 : 0.035)
  const panel2 = mix(surface, dark ? '#ffffff' : '#000000', dark ? 0.12 : 0.07)
  const sidebarFg = readableText(secondary)
  const accentFg = readableText(primary)
  const [ar, ag, ab] = hexToRgb(primary)
  return {
    dark,
    surface,
    surfaceFg,
    surfaceMuted: mix(surfaceFg, surface, dark ? 0.42 : 0.48),
    panel,
    panel2,
    line: dark ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.12)',
    inputBg: dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.035)',
    inputBorder: dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.16)',
    accent: primary,
    accentFg,
    accentSoft: `rgba(${ar}, ${ag}, ${ab}, ${dark ? 0.2 : 0.13})`,
    sidebar: secondary,
    sidebarFg,
    sidebarMuted: mix(sidebarFg, secondary, dark ? 0.42 : 0.35),
    sidebarActive: primary,
    sidebarActiveFg: accentFg,
    sidebarHover: mix(secondary, sidebarFg, 0.09),
    sidebarBorder: `rgba(${sidebarFg === '#ffffff' ? '255,255,255' : '0,0,0'}, .16)`,
    chartGrid: dark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)',
  }
}

export function paletteCss(palette: ClubPalette): CSSProperties {
  const t = buildTokens(palette)
  return {
    '--surface': t.surface,
    '--surface-fg': t.surfaceFg,
    '--surface-muted': t.surfaceMuted,
    '--panel': t.panel,
    '--panel-2': t.panel2,
    '--line': t.line,
    '--input-bg': t.inputBg,
    '--input-border': t.inputBorder,
    '--accent': t.accent,
    '--accent-fg': t.accentFg,
    '--accent-soft': t.accentSoft,
    '--sidebar': t.sidebar,
    '--sidebar-fg': t.sidebarFg,
    '--sidebar-muted': t.sidebarMuted,
    '--sidebar-active': t.sidebarActive,
    '--sidebar-active-fg': t.sidebarActiveFg,
    '--sidebar-hover': t.sidebarHover,
    '--sidebar-border': t.sidebarBorder,
    '--chart-grid': t.chartGrid,
  } as CSSProperties
}

export const BRAND = {
  green: '#0f5132',
  greenBright: '#1b7f4b',
  black: '#0b0b0b',
  white: '#ffffff',
  cream: '#f4f1ee',
}

export const DEFAULT_PALETTE: ClubPalette = {
  primary: '#1b7f4b',
  secondary: '#0b0b0b',
  surface: '#ffffff',
}

export const PRESET_PALETTES: { nombre: string; paleta: ClubPalette }[] = [
  { nombre: 'U.A.C. (rojo, negro y blanco)', paleta: { primary: '#e3232b', secondary: '#120b0c', surface: '#0a0607' } },
  { nombre: 'Demo Fútbol Club (verde, negro y blanco)', paleta: { primary: '#1b7f4b', secondary: '#0b0b0b', surface: '#ffffff' } },
  { nombre: 'Azul noche', paleta: { primary: '#2f6fed', secondary: '#0e1628', surface: '#0b1020' } },
  { nombre: 'Arena clara', paleta: { primary: '#b45309', secondary: '#1c1917', surface: '#fbf7ef' } },
  { nombre: 'Bordó', paleta: { primary: '#9f1239', secondary: '#1a0b10', surface: '#120a0d' } },
]
