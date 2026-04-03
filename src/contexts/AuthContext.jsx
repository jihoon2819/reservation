import { createContext, useContext, useState, useEffect } from 'react'
import { storage, KEYS } from '../utils/storage'
import { INITIAL_USERS } from '../data/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    if (!storage.get(KEYS.USERS)) storage.set(KEYS.USERS, INITIAL_USERS)
    const saved = storage.get(KEYS.AUTH)
    if (saved) setCurrentUser(saved)
    setLoading(false)
  }, [])

  function login(email, password) {
    const users = storage.get(KEYS.USERS) ?? []
    const user  = users.find(u => u.email === email && u.password === password)
    if (!user) return { success: false, error: '이메일 또는 비밀번호가 올바르지 않습니다.' }
    const { password: _, ...safeUser } = user
    setCurrentUser(safeUser)
    storage.set(KEYS.AUTH, safeUser)
    return { success: true }
  }

  function register(name, email, password, profile) {
    const users = storage.get(KEYS.USERS) ?? []
    if (users.find(u => u.email === email))
      return { success: false, error: '이미 사용 중인 이메일입니다.' }
    const newUser = {
      id: `user_${Date.now()}`,
      name, email, password,
      role: 'user',
      profile: { age: profile.age, gender: profile.gender, membership: false, reservationCount: 0 },
    }
    storage.set(KEYS.USERS, [...users, newUser])
    const { password: _, ...safeUser } = newUser
    setCurrentUser(safeUser)
    storage.set(KEYS.AUTH, safeUser)
    return { success: true }
  }

  function logout() {
    setCurrentUser(null)
    storage.remove(KEYS.AUTH)
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
