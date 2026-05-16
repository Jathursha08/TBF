import { createContext, useContext, useState, useEffect } from 'react'
import { jwtDecode } from '../utils/jwtDecode'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('tbf_token') || null)
  const [user, setUser]   = useState(() => {
    try {
      const saved = localStorage.getItem('tbf_user')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })

  // Decode user id from token if user info not yet stored
  useEffect(() => {
    if (token && !user) {
      try {
        const decoded = jwtDecode(token)
        setUser({ id: decoded.id })
      } catch { /* invalid token */ }
    }
  }, [token])

  const login = (token, userData = null) => {
    localStorage.setItem('tbf_token', token)
    if (userData) localStorage.setItem('tbf_user', JSON.stringify(userData))
    setToken(token)
    if (userData) {
      setUser(userData)
    } else {
      try {
        const decoded = jwtDecode(token)
        setUser({ id: decoded.id })
      } catch {
        setUser(null)
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('tbf_token')
    localStorage.removeItem('tbf_user')
    setToken(null)
    setUser(null)
  }

  const mergeUser = (partial) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...partial }
      localStorage.setItem('tbf_user', JSON.stringify(next))
      return next
    })
  }

  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ token, user, login, logout, mergeUser, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
