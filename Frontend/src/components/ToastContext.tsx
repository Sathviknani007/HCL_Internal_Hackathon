import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { CheckCircle2, Info, X } from 'lucide-react'

interface ToastItem {
  id: number
  message: string
  tone: 'info' | 'success'
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastItem['tone']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null)

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = Date.now()
      setToast({ id, message, tone })
      window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current))
      }, 3200)
    },
    [],
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          className="fixed right-4 bottom-4 z-[60] max-w-sm"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-[#17243A]/15 bg-[#17243A] px-4 py-3 text-sm font-medium text-white shadow-xl">
            {toast.tone === 'success' ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#4ADE80]"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="h-4 w-4 shrink-0 text-[#F36F21]"
                aria-hidden="true"
              />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-1 rounded p-0.5 text-slate-300 transition-colors hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return ctx
}
