'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User, UserRole } from './types'
import { getCurrentUser, setCurrentUser, getUserByEmail, createUser } from './store'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, password: string, name: string, role: UserRole) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = getCurrentUser()
    setUser(storedUser)
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500))
    
    const existingUser = getUserByEmail(email)
    if (!existingUser) {
      return { success: false, error: 'No account found with this email' }
    }
    
    // In a real app, we'd verify the password hash
    // For demo, we accept any password for existing users
    setUser(existingUser)
    setCurrentUser(existingUser)
    return { success: true }
  }

  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole
  ): Promise<{ success: boolean; error?: string }> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500))
    
    const existingUser = getUserByEmail(email)
    if (existingUser) {
      return { success: false, error: 'An account with this email already exists' }
    }
    
    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
    }
    
    createUser(newUser)
    setUser(newUser)
    setCurrentUser(newUser)
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
