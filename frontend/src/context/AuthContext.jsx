import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('roadsos_token')
    const storedUser = localStorage.getItem('roadsos_user')
    if (token && storedUser) {
      setUser(JSON.parse(storedUser))
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    localStorage.setItem('roadsos_token', data.access_token)
    localStorage.setItem('roadsos_user', JSON.stringify(data.user))
    api.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`
    setUser(data.user)
    return data
  }

  const register = async (name, email, password, phone = '') => {
    const { data } = await api.post('/api/auth/register', { name, email, password, phone })
    localStorage.setItem('roadsos_token', data.access_token)
    localStorage.setItem('roadsos_user', JSON.stringify(data.user))
    api.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('roadsos_token')
    localStorage.removeItem('roadsos_user')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  const updateUser = (updatedFields) => {
    const merged = { ...user, ...updatedFields }
    setUser(merged)
    localStorage.setItem('roadsos_user', JSON.stringify(merged))
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
