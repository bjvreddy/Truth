'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { getApiBaseUrl } from '@/lib/api'

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return undefined;
}
interface AuthUser {
  id: string
  email: string
  username: string
  first_name?: string
  last_name?: string
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, username: string, password: string, first_name?: string, last_name?: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('truth_user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('truth_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const API_BASE_URL = getApiBaseUrl()
      const csrfToken = getCookie('csrftoken')
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (csrfToken) headers['X-CSRFToken'] = csrfToken

      const response = await fetch(`${API_BASE_URL}/auth/login/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ username, password }),
        credentials: 'include'
      })

      if (!response.ok) {
        const data = await response.json()
        return { success: false, error: data.error || 'Login failed' }
      }

      const data = await response.json()
      const userData: AuthUser = {
        id: data.id,
        email: data.email,
        username: data.username,
      }
      setUser(userData)
      localStorage.setItem('truth_user', JSON.stringify(userData))
      return { success: true }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const register = async (email: string, username: string, password: string, first_name?: string, last_name?: string) => {
    try {
      const API_BASE_URL = getApiBaseUrl()
      const csrfToken = getCookie('csrftoken')
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (csrfToken) headers['X-CSRFToken'] = csrfToken

      const response = await fetch(`${API_BASE_URL}/auth/register/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ email, username, password, first_name, last_name }),
        credentials: 'include'
      })

      if (!response.ok) {
        const data = await response.json()
        let errorMessage = data.error || 'Registration failed'
        if (!data.error && typeof data === 'object') {
          const firstKey = Object.keys(data)[0];
          if (firstKey && Array.isArray(data[firstKey])) {
            errorMessage = `${firstKey}: ${data[firstKey][0]}`
          } else if (firstKey && typeof data[firstKey] === 'string') {
            errorMessage = data[firstKey]
          }
        }
        return { success: false, error: errorMessage }
      }

      const data = await response.json()
      const userData: AuthUser = {
        id: data.id,
        email: data.email,
        username: data.username,
      }
      setUser(userData)
      localStorage.setItem('truth_user', JSON.stringify(userData))
      return { success: true }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const logout = async () => {
    try {
      const API_BASE_URL = getApiBaseUrl()
      const csrfToken = getCookie('csrftoken')
      const headers: Record<string, string> = {}
      if (csrfToken) headers['X-CSRFToken'] = csrfToken

      await fetch(`${API_BASE_URL}/auth/logout/`, {
        method: 'POST',
        headers,
        credentials: 'include'
      })
    } catch {
      // Ignore logout errors
    } finally {
      setUser(null)
      localStorage.removeItem('truth_user')
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      isAuthenticated: !!user
    }}>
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
