export const Roles = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  DT: 'dt',
  AYUDANTE: 'ayudante',
} as const

export const ROLE_LABELS: Record<string, string> = {
  superadmin: 'Superadmin',
  admin: 'Admin',
  dt: 'Director técnico',
  ayudante: 'Ayudante',
}

export const Permissions = {
  LEER_CLUB: 'lectura:club',
  ESCRIBIR_CLUB: 'escritura:club',
  LEER_EQUIPO: 'lectura:equipo',
  ESCRIBIR_EQUIPO: 'escritura:equipo',
  LEER_JUGADOR: 'lectura:jugador',
  ESCRIBIR_JUGADOR: 'escritura:jugador',
  LEER_ASISTENCIA: 'lectura:asistencia',
  ESCRIBIR_ASISTENCIA: 'escritura:asistencia',
  LEER_LESION: 'lectura:lesion',
  ESCRIBIR_LESION: 'escritura:lesion',
  LEER_EVALUACION: 'lectura:evaluacion',
  ESCRIBIR_EVALUACION: 'escritura:evaluacion',
  LEER_SESION: 'lectura:sesion',
  ESCRIBIR_SESION: 'escritura:sesion',
  LEER_PARTIDO: 'lectura:partido',
  ESCRIBIR_PARTIDO: 'escritura:partido',
  LEER_PALETA: 'lectura:paleta',
  ESCRIBIR_PALETA: 'escritura:paleta',
  LEER_USUARIO: 'lectura:usuario',
  ESCRIBIR_USUARIO: 'escritura:usuario',
} as const

export const PERMISSION_CATALOG = [
  { nombre: 'lectura:club', descripcion: 'Ver clubes y sus datos', grupo: 'Club', roles: 'Todos' },
  { nombre: 'escritura:club', descripcion: 'Crear y editar clubes', grupo: 'Club', roles: 'Admin / Superadmin' },
  { nombre: 'lectura:equipo', descripcion: 'Ver equipos y categorías', grupo: 'Equipos', roles: 'Todos' },
  { nombre: 'escritura:equipo', descripcion: 'Crear y editar equipos/categorías', grupo: 'Equipos', roles: 'Admin / DT' },
  { nombre: 'lectura:jugador', descripcion: 'Ver plantel y fichas', grupo: 'Plantel', roles: 'Todos' },
  { nombre: 'escritura:jugador', descripcion: 'Crear y editar jugadores', grupo: 'Plantel', roles: 'Admin / DT' },
  { nombre: 'lectura:asistencia', descripcion: 'Ver asistencias', grupo: 'Asistencias', roles: 'Todos' },
  { nombre: 'escritura:asistencia', descripcion: 'Cargar asistencias y planillas', grupo: 'Asistencias', roles: 'Admin / DT' },
  { nombre: 'lectura:lesion', descripcion: 'Ver lesiones', grupo: 'Lesiones', roles: 'Todos' },
  { nombre: 'escritura:lesion', descripcion: 'Registrar y editar lesiones', grupo: 'Lesiones', roles: 'Admin / DT' },
  { nombre: 'lectura:evaluacion', descripcion: 'Ver evaluaciones físicas', grupo: 'Evaluaciones', roles: 'Todos' },
  { nombre: 'escritura:evaluacion', descripcion: 'Cargar evaluaciones físicas', grupo: 'Evaluaciones', roles: 'Admin / DT' },
  { nombre: 'lectura:sesion', descripcion: 'Ver sesiones de entrenamiento', grupo: 'Sesiones', roles: 'Todos' },
  { nombre: 'escritura:sesion', descripcion: 'Crear y editar sesiones', grupo: 'Sesiones', roles: 'Admin / DT' },
  { nombre: 'lectura:partido', descripcion: 'Ver partidos y estadísticas', grupo: 'Partidos', roles: 'Todos' },
  { nombre: 'escritura:partido', descripcion: 'Cargar partidos, alineación y estadísticas', grupo: 'Partidos', roles: 'Admin / DT' },
  { nombre: 'lectura:paleta', descripcion: 'Ver la paleta del club', grupo: 'Apariencia', roles: 'Todos' },
  { nombre: 'escritura:paleta', descripcion: 'Cambiar colores del sidebar y del contenido', grupo: 'Apariencia', roles: 'Admin / Superadmin' },
  { nombre: 'lectura:usuario', descripcion: 'Ver usuarios y roles', grupo: 'Administración', roles: 'Superadmin' },
  { nombre: 'escritura:usuario', descripcion: 'Asignar roles y clubes a usuarios', grupo: 'Administración', roles: 'Superadmin' },
]

export const POS: [string, string, string, number, number][] = [
  ['Arquero', 'ARQ', 'Arq.', 8, 40],
  ['Defensor central', 'DFC', 'Def.', 26, 40],
  ['Lateral derecho', 'LTD', 'Def.', 30, 66],
  ['Lateral izquierdo', 'LTI', 'Def.', 30, 14],
  ['Volante central', 'VC', 'Med.', 50, 40],
  ['Volante derecho', 'VD', 'Med.', 58, 64],
  ['Volante izquierdo', 'VI', 'Med.', 58, 16],
  ['Volante ofensivo', 'VO', 'VO', 72, 40],
  ['Extremo derecho', 'ED', 'Ext.', 84, 66],
  ['Extremo izquierdo', 'EI', 'Ext.', 84, 14],
  ['Delantero', 'DEL', 'Del.', 98, 40],
]

export const LINES = ['Arq.', 'Def.', 'Med.', 'VO', 'Ext.', 'Del.']

export const posShort = (nombre: string | null | undefined): string =>
  POS.find((x) => x[0] === nombre)?.[2] || ''

export const GR = {
  of: {
    label: 'Fase ofensiva',
    items: ['Posicionamiento', 'Desmarque', 'Desdoble', '1vs1', 'Apoyo', 'Triangulaciones', 'Diagonales'],
  },
  df: {
    label: 'Fase defensiva',
    items: ['Posicionamiento', 'Relevo', 'Coberturas', 'Interceptación', '1vs1', 'Presión', 'Retroceso'],
  },
  tc: {
    label: 'Aspectos técnicos',
    items: ['Recepción', 'Conducción', 'Pase', 'Remate', 'Golpe de cabeza', 'Regate'],
  },
  fi: {
    label: 'Aspectos físicos',
    items: ['Resistencia general', 'Fuerza general', 'Velocidad general', 'Saltabilidad', 'Resistencia - Fuerza', 'Resistencia - Velocidad', 'Fuerza explosiva'],
  },
} as const

export type GrupoCapacidad = keyof typeof GR

export const CODES: Record<string, string> = {
  A: 'Asistencia',
  J: 'Falta justificada',
  I: 'Falta injustificada',
  L: 'Lesión',
}

export const TASKTYPES = [
  'Calentamiento', 'Rueda de pases', 'Definición', 'Fútbol modificado', 'Variante',
  'Posesión', 'Táctica', 'Físico', 'Pelota parada', 'Vuelta a la calma',
]

export const ZONAS = [
  'Cabeza', 'Cuello', 'Hombro', 'Brazo', 'Codo', 'Muñeca / mano', 'Tronco',
  'Espalda', 'Cadera / ingle', 'Muslo', 'Rodilla', 'Pierna', 'Tobillo', 'Pie',
]

export const TIPOS = [
  'Muscular', 'Articular', 'Ligamentaria', 'Tendinosa', 'Ósea', 'Contusión',
  'Enfermedad', 'Otra',
]

export const FORMS: Record<string, number[]> = {
  '4-4-2': [4, 4, 2],
  '4-3-3': [4, 3, 3],
  '4-2-3-1': [4, 2, 3, 1],
  '3-5-2': [3, 5, 2],
  '3-4-3': [3, 4, 3],
  '5-3-2': [5, 3, 2],
}

export interface LineupSlot {
  l: string
  x: number
  y: number
}

export function slotLabel(ri: number, nl: number, n: number, k: number): string {
  if (ri === 0) {
    return (
      {
        3: ['Central izq.', 'Central', 'Central der.'],
        4: ['Lat. izq.', 'Central izq.', 'Central der.', 'Lat. der.'],
        5: ['Lat. izq.', 'Central izq.', 'Central', 'Central der.', 'Lat. der.'],
      }[n] || []
    )[k] || 'Defensor'
  }
  if (ri === nl - 1) {
    if (n === 1) return 'Delantero'
    if (n === 2) return k ? 'Delantero der.' : 'Delantero izq.'
    return ['Extremo izq.', 'Delantero', 'Extremo der.'][k]
  }
  if (nl === 4 && ri === 2) {
    return ['Volante izq.', 'Enganche', 'Volante der.'][k] || 'Volante'
  }
  return n === 1
    ? 'Volante'
    : n === 2
      ? k
        ? 'Volante der.'
        : 'Volante izq.'
      : k === 0
        ? 'Volante izq.'
        : k === n - 1
          ? 'Volante der.'
          : 'Volante'
}

/** Replica exacta de slotsOf() del HTML original. */
export function slotsOf(form: string): LineupSlot[] {
  const rows = FORMS[form] || FORMS['4-4-2']
  const nl = rows.length
  const out: LineupSlot[] = [{ l: 'Arquero', x: 8, y: 40 }]
  rows.forEach((n, ri) => {
    const x = nl === 1 ? 60 : 28 + (64 * ri) / (nl - 1)
    for (let k = 0; k < n; k++) {
      out.push({
        l: slotLabel(ri, nl, n, k),
        x: Math.round(x),
        y: n === 1 ? 40 : Math.round(12 + (56 * k) / (n - 1)),
      })
    }
  })
  return out
}

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const DIAS = 'DLMMJVS'

export const TESTS = [
  {
    id: 'm1000', nombre: 'Test 1000 mts', main: 'kmh', hi: true,
    campos: [
      { k: 'tiempo', l: 'Tiempo', t: 'time', ph: 'm:ss' },
      { k: 'vo2', l: 'VO₂', u: 'ml/kg/min' },
      { k: 'fcmax', l: 'FC máx', u: 'ppm' },
      { k: 'fc2', l: 'FC 2 min', u: 'ppm' },
    ],
    calculados: [
      { k: 'kmh', l: 'Km/h', d: 1, fn: (x: Record<string, number>) => 3600 / x.tiempo },
      { k: 'ms', l: 'Met/seg', d: 2, fn: (x: Record<string, number>) => 1000 / x.tiempo },
      { k: 'rec', l: 'Recuper.', d: 0, fn: (x: Record<string, number>) => x.fcmax - x.fc2 },
    ],
  },
  {
    id: 'v20', nombre: 'Test Velocidad 20mts', main: 'ms', hi: true,
    campos: [{ k: 'tiempo', l: 'Tiempo', u: 's', ph: '0,00' }],
    calculados: [
      { k: 'ms', l: 'Met/seg', d: 2, fn: (x: Record<string, number>) => 20 / x.tiempo },
      { k: 'kmh', l: 'Km/h', d: 1, fn: (x: Record<string, number>) => 72 / x.tiempo },
    ],
  },
  {
    id: 'rsa', nombre: 'Test Resistencia sprint 20mts', main: 'prom', hi: false,
    campos: [
      { k: 'mejor', l: 'Mejor sprint', u: 's' },
      { k: 'prom', l: 'Promedio', u: 's' },
      { k: 'peor', l: 'Peor sprint', u: 's' },
    ],
    calculados: [
      { k: 'fat', l: 'Fatiga %', d: 1, fn: (x: Record<string, number>) => ((x.peor - x.mejor) / x.mejor) * 100 },
    ],
  },
  {
    id: 'vo2', nombre: 'Test Vo2 cinta', main: 'vo2', hi: true,
    campos: [
      { k: 'vo2', l: 'VO₂ máx', u: 'ml/kg/min' },
      { k: 'fcmax', l: 'FC máx', u: 'ppm' },
      { k: 'vel', l: 'Vel. final', u: 'km/h' },
    ],
    calculados: [],
  },
  {
    id: 'yyir', nombre: 'Yo-Yo recuperación intermitente', main: 'dist', hi: true,
    campos: [
      { k: 'nivel', l: 'Nivel', t: 'text' },
      { k: 'dist', l: 'Distancia', u: 'm' },
      { k: 'fcmax', l: 'FC máx', u: 'ppm' },
    ],
    calculados: [
      { k: 'vo2', l: 'VO₂ est. (IR1)', d: 1, fn: (x: Record<string, number>) => x.dist * 0.0084 + 36.4 },
    ],
  },
  {
    id: 'yyer', nombre: 'Yo-Yo resistencia', main: 'dist', hi: true,
    campos: [
      { k: 'nivel', l: 'Nivel', t: 'text' },
      { k: 'dist', l: 'Distancia', u: 'm' },
      { k: 'fcmax', l: 'FC máx', u: 'ppm' },
    ],
    calculados: [],
  },
  {
    id: 'flex', nombre: 'Test flexibilidad', main: 'cm', hi: true,
    campos: [{ k: 'cm', l: 'Alcance', u: 'cm' }],
    calculados: [],
  },
  {
    id: 'fza', nombre: 'Test fuerza', main: 'rm', hi: true,
    campos: [
      { k: 'ej', l: 'Ejercicio', t: 'text' },
      { k: 'kg', l: 'Carga', u: 'kg' },
      { k: 'rep', l: 'Repeticiones' },
    ],
    calculados: [
      { k: 'rm', l: '1RM est. (kg)', d: 1, fn: (x: Record<string, number>) => x.kg * (1 + x.rep / 30) },
    ],
  },
  {
    id: 'dj', nombre: 'Test saltabilidad (DJ)', main: 'rsi', hi: true,
    campos: [
      { k: 'h', l: 'Altura', u: 'cm' },
      { k: 'tc', l: 'Contacto', u: 'ms' },
    ],
    calculados: [
      { k: 'rsi', l: 'Índice reactivo', d: 2, fn: (x: Record<string, number>) => (x.h / 100) / (x.tc / 1000) },
    ],
  },
  {
    id: 'mult', nombre: 'Test saltabilidad (multisaltos 15s)', main: 'h', hi: true,
    campos: [
      { k: 'n', l: 'Saltos' },
      { k: 'h', l: 'Altura media', u: 'cm' },
    ],
    calculados: [],
  },
  {
    id: 'sj', nombre: 'Test saltabilidad (SJ – CMJ – SJC)', main: 'cmj', hi: true,
    campos: [
      { k: 'sj', l: 'SJ', u: 'cm' },
      { k: 'cmj', l: 'CMJ', u: 'cm' },
      { k: 'sjc', l: 'SJC', u: 'cm' },
    ],
    calculados: [
      { k: 'el', l: 'Índice elástico %', d: 1, fn: (x: Record<string, number>) => ((x.cmj - x.sj) / x.sj) * 100 },
    ],
  },
]

export type TestDef = (typeof TESTS)[number]

export const NAV_ITEMS = [
  { key: 'inicio', to: '', label: 'Inicio', permission: null },
  { key: 'jugadores', to: 'jugadores', label: 'Jugadores', permission: 'lectura:jugador' },
  { key: 'comparar', to: 'comparar', label: 'Comparar', permission: 'lectura:jugador' },
  { key: 'asistencias', to: 'asistencias', label: 'Asistencias', permission: 'lectura:asistencia' },
  { key: 'evaluaciones', to: 'evaluaciones', label: 'Evaluaciones físicas', permission: 'lectura:evaluacion' },
  { key: 'lesiones', to: 'lesiones', label: 'Lesiones', permission: 'lectura:lesion' },
  { key: 'sesiones', to: 'sesiones', label: 'Sesiones', permission: 'lectura:sesion' },
  { key: 'partidos', to: 'partidos', label: 'Partidos', permission: 'lectura:partido' },
  { key: 'general', to: 'general', label: 'Datos generales', permission: 'lectura:equipo' },
]
