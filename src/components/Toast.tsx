import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

interface ToastContextType {
  notify: (message: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  const notify = useCallback((next: string) => {
    setMessage(next)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 2600)
  }, [])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      {message && (
        <div
          role="status"
          className="fixed left-1/2 z-[90] -translate-x-1/2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black shadow-2xl"
          style={{ bottom: 'calc(90px + env(safe-area-inset-bottom, 0px))' }}
        >
          {message}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider')
  return ctx
}
