import { createContext, useContext, useState } from 'react'
import { loginUser, logoutUser } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { uid, email, role, name }

  const login = async (email, password) => {
    const userData = await loginUser(email, password) // throws on failure
    setUser(userData)
    return userData
  }

  const logout = async () => {
    await logoutUser()
    setUser(null)
  }

  const isAdmin = user?.role === 'Admin'
  const isLead  = user?.role === 'Lead' || user?.role === 'Admin'

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin, isLead }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
