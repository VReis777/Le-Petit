import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { api, clearSession, getToken, getUser, setSession, type AuthUser } from '../lib/api'

interface AuthCtx {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  logout: () => void
  refreshUser: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getUser())
  const [loading] = useState(false)

  const refreshUser = async () => {
    if (!getToken()) {
      setUser(null)
      return
    }
    try {
      const me = await api<AuthUser>('/api/auth/me')
      setUser(me)
      localStorage.setItem('lepetit_user', JSON.stringify(me))
    } catch {
      clearSession()
      setUser(null)
    }
  }

  const login = async (email: string, password: string) => {
    const res = await api<{
      token: string
      role: string
      email: string
      mustChangePassword: boolean
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    const u: AuthUser = {
      id: 0,
      email: res.email,
      role: res.role as AuthUser['role'],
      mustChangePassword: res.mustChangePassword,
    }
    setSession(res.token, u)
    setUser(u)
    await refreshUser()
    return getUser() ?? u
  }

  const logout = () => {
    clearSession()
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, login, logout, refreshUser }), [user, loading])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
