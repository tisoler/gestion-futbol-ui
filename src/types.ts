export interface ClubPalette {
  primary: string
  secondary: string
  surface: string
}

export interface Club {
  id: number
  nombre: string
  slug: string
  escudo: string | null
  paleta: ClubPalette
  estado?: string
}

export interface Equipo {
  id: number
  idClub: number
  nombre: string
  temporada: string
  entrenador: string | null
  preparadorFisico: string | null
  cancha: string | null
}

export interface VideoLink {
  titulo: string
  url: string
}

export interface Jugador {
  id: number
  idEquipo: number
  numero: number | null
  nombre: string
  nacimiento: string | null
  lugar: string | null
  dni: string | null
  domicilio: string | null
  telefono: string | null
  peso: number | null
  altura: number | null
  pierna: string | null
  foto: string | null
  posicion: string | null
  posicion2: string | null
  posicion3: string | null
  capTc: number | null
  capFi: number | null
  capTa: number | null
  psiquica: number | null
  personalidad: number | null
  resumen: string | null
  vals: Record<string, number | string>
  videos: VideoLink[]
}

export interface Asistencia {
  idJugador: number
  fecha: string
  idEquipo: number
  estado: 'A' | 'J' | 'I' | 'L'
}

export interface Lesion {
  id: number
  idEquipo: number
  idJugador: number
  lesion: string | null
  desde: string | null
  hasta: string | null
  tipo: string | null
  zona: string | null
  causa: string | null
  medico: string | null
  tratamiento: string | null
}

export interface Evaluacion {
  id: number
  idEquipo: number
  idJugador: number
  test: string
  fecha: string
  valores: Record<string, string | number>
}

export interface TareaSesion {
  tipo?: string
  contenidos?: string
  tarea?: string
  normas?: string
  incidir?: string
  variantes?: string
  foto?: string
}

export interface Sesion {
  id: number
  idEquipo: number
  temporada: string | null
  meso: string | null
  micro: string | null
  numero: string | null
  fecha: string | null
  entrenador: string | null
  ausencias: string | null
  observaciones: string | null
  tareas: TareaSesion[]
}

export interface PartidoEstadistica {
  idPartido: number
  idJugador: number
  titular: boolean
  minutos: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
}

export interface Partido {
  id: number
  idEquipo: number
  fecha: string | null
  rival: string | null
  condicion: string | null
  competencia: string | null
  golesFavor: number | null
  golesContra: number | null
  observaciones: string | null
  links: VideoLink[]
  formacion: string | null
  alineacion: Record<string, number | null>
  estadisticas: PartidoEstadistica[]
}

export interface DatosEquipo {
  club: Club
  equipo: Equipo
  jugadores: Jugador[]
  asistencias: Asistencia[]
  lesiones: Lesion[]
  evaluaciones: Evaluacion[]
  sesiones: Sesion[]
  partidos: Partido[]
}

export interface AuthUser {
  id: string
  nombreUsuario: string
  email: string | null
  roles: string[]
  permisos: string[]
  idClubes: number[]
  currentClubId: number | null
  esSuperadmin: boolean
  esDemo: boolean
}
