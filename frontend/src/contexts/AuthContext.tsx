import React, { createContext, useContext, useEffect, useState } from 'react'
import { api, setAuthToken } from '../lib/api'

type User = { id?: number; username?: string } | null

type AuthContextType = {
  user: User
  token: string | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function parseJwt(token: string): any {
  try {
    const payload = token.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded)
  } catch (e) {
    return null
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => (typeof window !== 'undefined' ? localStorage.getItem('token') : null))
  const [user, setUser] = useState<User>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setAuthToken(token)
    if (token) {
      const p = parseJwt(token)
      setUser(p ? { id: p.id, username: p.username } : null)
    } else setUser(null)
  }, [token])

  async function login(username: string, password: string) {
    setLoading(true)
    try {
      const res = await api.post<{ token: string }>('/auth/login', { username, password })
      const t = (res as any).token
      setToken(t)
      setAuthToken(t)
      setLoading(false)
    } catch (err) {
      setLoading(false)
      throw err
    }
  }

  function logout() {
    setToken(null)
    setAuthToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, token, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
