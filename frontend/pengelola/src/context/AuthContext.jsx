import { createContext, useContext, useEffect, useState } from 'react'
import { apiRequest, getToken, setToken } from '../services/apiClient'

const USER_KEY = 'rise_pengelola_user'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function restoreSession() {
      if (!getToken()) {
        if (active) {
          setUser(null)
          setLoading(false)
        }
        return
      }
      try {
        const response = await apiRequest('/auth/me')
        const current = response?.user
        if (!current || current.role !== 'pengelola') {
          throw new Error('Akun bukan pengelola.')
        }
        if (!active) return
        setUser(current)
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(current))
        } catch {
          // ignore storage errors
        }
      } catch {
        setToken(null)
        try {
          localStorage.removeItem(USER_KEY)
        } catch {
          // ignore storage errors
        }
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreSession()
    return () => {
      active = false
    }
  }, [])

  async function login(email, password) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    if (response?.user?.role !== 'pengelola') {
      const error = new Error('Akun ini bukan akun pengelola.')
      error.status = 403
      throw error
    }
    setToken(response.token)
    setUser(response.user)
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(response.user))
    } catch {
      // ignore storage errors
    }
  }

  async function logout() {
    try {
      if (getToken()) await apiRequest('/auth/logout', { method: 'POST' })
    } catch {
      // always clear local session
    } finally {
      setToken(null)
      setUser(null)
      try {
        localStorage.removeItem(USER_KEY)
      } catch {
        // ignore storage errors
      }
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}
