export const SOCIAL = {
  instagram: 'https://www.instagram.com/videoanalisis_futbol.ar/',
  youtube: 'https://www.youtube.com/@videoanalisisfutbol10',
}

export function AppMark({ size = 36 }: { size?: number }) {
  return (
    <img
      src="/brand-badge.png"
      width={size}
      height={size}
      alt="Videoanálisis Fútbol"
      className="shrink-0 select-none rounded-full object-cover"
      style={{ width: size, height: size }}
      draggable={false}
    />
  )
}

export function AppLogo({
  variant = 'light',
  size = 38,
  large = false,
  withTagline = true,
}: {
  variant?: 'light' | 'dark'
  size?: number
  large?: boolean
  withTagline?: boolean
}) {
  const light = variant === 'light'
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <AppMark size={size} />
      <span className="min-w-0 leading-none">
        {large ? (
          <>
            <span
              className="block whitespace-nowrap font-bold uppercase leading-none tracking-[0.08em] text-[13px] sm:text-[15px]"
              style={{ fontFamily: 'var(--font-display)', color: light ? '#0b0b0b' : '#ffffff' }}
            >
              Videoanálisis
            </span>
            <span
              className="mt-0.5 block whitespace-nowrap font-bold uppercase leading-none tracking-[0.08em] text-[17px] sm:text-[19px]"
              style={{ fontFamily: 'var(--font-display)', color: '#7ed321' }}
            >
              Fútbol
            </span>
          </>
        ) : (
          <span
            className="block whitespace-nowrap font-bold uppercase leading-none tracking-[0.02em] text-[15px]"
            style={{ fontFamily: 'var(--font-display)', color: light ? '#0b0b0b' : '#ffffff' }}
          >
            VIDEOANÁLISIS <span style={{ color: '#7ed321' }}>FÚTBOL</span>
          </span>
        )}
        {withTagline && (
          <span
            className={`mt-1 block whitespace-nowrap uppercase leading-none tracking-[0.22em] ${large ? 'text-[7px] sm:text-[8px]' : 'text-[7px]'}`}
            style={{ color: light ? 'rgba(11,11,11,.55)' : 'rgba(255,255,255,.62)' }}
          >
            Análisis de rendimiento
          </span>
        )}
      </span>
    </span>
  )
}
