import { useEffect, useState } from 'react'
import api, { setAuthToken } from '../lib/api'

export default function useAuth() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  useEffect(() => {
    setAuthToken(token)
  }, [token])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setUser(data.user); setToken(data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    localStorage.setItem('token', data.token)
  }
  const register = async (name, email, password) => {
    await api.post('/auth/register', { name, email, password })
    await login(email, password)
  }
  const logout = () => {
    setUser(null); setToken(null)
    localStorage.removeItem('user'); localStorage.removeItem('token')
    setAuthToken(null)
  }
  return { user, token, login, register, logout }
}
