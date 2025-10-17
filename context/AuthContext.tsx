import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiFetch, saveToken, clearToken } from '../lib/api'
import { registerForPushNotificationsAsync } from '../lib/notifications'
import type { Role } from '../lib/types'

type User = { id: string; email: string; role: Role } | null

type AuthContextType = {
  user: User
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (payload: Record<string, any>) => Promise<void>
  sendOtp: (email: string) => Promise<void>
  verifyOtp: (email: string, code: string) => Promise<void>
  signupAfterOtp: (payload: Record<string, any>) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null)
  const [loading, setLoading] = useState(false)

  async function login(email: string, password: string) {
    setLoading(true)
    try {
      const res = await apiFetch('/api/auth/mobile-login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      if (res?.token) {
        await saveToken(res.token)
        setUser(res.user)
        // Register push token (best-effort)
        try { await registerForPushNotificationsAsync() } catch {}
      }
    } finally {
      setLoading(false)
    }
  }

  async function signup(payload: Record<string, any>) {
    setLoading(true)
    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
      // signup endpoint sets cookie for web; mobile uses Authorization with returned token
      // If backend is adjusted to return token for mobile signup, we can save it here
    } finally {
      setLoading(false)
    }
  }

  // Send OTP to email using existing webapp endpoint
  async function sendOtp(email: string) {
    if (!email) throw new Error('Email is required')
    await apiFetch('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    })
  }

  // Verify OTP code using existing webapp endpoint
  async function verifyOtp(email: string, code: string) {
    if (!email || !code) throw new Error('Email and code are required')
    await apiFetch('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code })
    })
  }

  // Complete signup AFTER successful OTP verification, then auto-login on mobile
  async function signupAfterOtp(payload: Record<string, any>) {
    if (!payload?.email || !payload?.password) {
      throw new Error('Email and password are required to complete signup')
    }
    // Create account
    await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    // Then obtain mobile token explicitly
    await login(payload.email, payload.password)
  }

  async function logout() {
    setLoading(true)
    try {
      await clearToken()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const value = useMemo(
    () => ({ user, loading, login, signup, sendOtp, verifyOtp, signupAfterOtp, logout }),
    [user, loading]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
