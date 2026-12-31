import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  authApi,
  hasStoredRefreshToken,
  refreshSession,
  setTokens,
  setUnauthorizedHandler,
  type AuthResponse,
  type UserResponse,
} from '../api/auth.ts'

const DEMO_SESSION_KEY = 'bz_ui_demo_mode'

const DEMO_USER: UserResponse = {
  id: 'demo-preview-user',
  userId: 'BZ482910',
  firstName: 'Aarav',
  lastName: 'Sharma',
  accountNumber: '12345678901',
  mobileNumber: '9876543210',
  address: '123 MG Road, Bengaluru',
  email: 'aarav.sharma@bankzenith.example',
  role: 'ROLE_USER',
  enabled: true,
  createdAt: new Date().toISOString(),
}

interface AuthContextValue {
  user: UserResponse | null
  isAuthenticated: boolean
  isDemoMode: boolean
  isInitializing: boolean
  setSession: (auth: AuthResponse) => void
  enterDemoMode: () => void
  refreshUser: () => Promise<UserResponse | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function isDemoStored(): boolean {
  try {
    return window.sessionStorage.getItem(DEMO_SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [isInitializing, setIsInitializing] = useState<boolean>(
    hasStoredRefreshToken() || isDemoStored(),
  )

  const clearSession = useCallback(() => {
    setTokens(null)
    setUser(null)
    setIsDemoMode(false)
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  /* Restore real session via refresh token, or local UI preview flag */
  useEffect(() => {
    if (hasStoredRefreshToken()) {
      let cancelled = false
      ;(async () => {
        const session = await refreshSession()
        if (!cancelled) {
          setUser(session?.user ?? null)
          setIsDemoMode(false)
          setIsInitializing(false)
        }
      })()
      return () => {
        cancelled = true
      }
    }

    if (isDemoStored()) {
      setUser(DEMO_USER)
      setIsDemoMode(true)
    }
    setIsInitializing(false)
  }, [])

  const setSession = useCallback((auth: AuthResponse) => {
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      /* ignore */
    }
    setTokens(auth)
    setIsDemoMode(false)
    setUser(auth.user)
  }, [])

  const enterDemoMode = useCallback(() => {
    setTokens(null)
    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, 'true')
    } catch {
      /* ignore */
    }
    setIsDemoMode(true)
    setUser(DEMO_USER)
  }, [])

  const refreshUser = useCallback(async () => {
    if (isDemoMode) return DEMO_USER
    try {
      const latest = await authApi.me()
      setUser(latest)
      return latest
    } catch {
      return null
    }
  }, [isDemoMode])

  const logout = useCallback(async () => {
    if (!isDemoMode) {
      await authApi.logout()
    }
    clearSession()
  }, [clearSession, isDemoMode])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isDemoMode,
        isInitializing,
        setSession,
        enterDemoMode,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
