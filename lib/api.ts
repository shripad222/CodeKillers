import Constants from 'expo-constants'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const ENV = (Constants.expoConfig?.extra as any) || {}
// Prefer runtime env var for flexibility; fallback to app.json extra; then localhost
const API_FROM_ENV = process.env.EXPO_PUBLIC_API_URL as string | undefined
export const API_BASE_URL: string = (API_FROM_ENV || ENV.API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')

const TOKEN_KEY = 'auth_token'

export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    try { window?.localStorage?.setItem(TOKEN_KEY, token) } catch {}
    return
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token)
}

export async function getToken() {
  if (Platform.OS === 'web') {
    try { return window?.localStorage?.getItem(TOKEN_KEY) || null } catch { return null }
  }
  return await SecureStore.getItemAsync(TOKEN_KEY)
}

export async function clearToken() {
  if (Platform.OS === 'web') {
    try { window?.localStorage?.removeItem(TOKEN_KEY) } catch {}
    return
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY)
}

export async function apiFetch(path: string, init: RequestInit = {}, timeoutMs = 10000) {
  const token = await getToken()
  const headers: any = { 'Content-Type': 'application/json', ...(init.headers || {}) }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
    // For endpoints that expect cookie-based auth, also include the session cookie explicitly
    const existingCookie = (headers['Cookie'] || headers['cookie']) as string | undefined
    const sessionCookie = `session=${token}`
    headers['Cookie'] = existingCookie ? `${existingCookie}; ${sessionCookie}` : sessionCookie
  }
  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
    const res = await fetch(url, {
      ...init,
      headers,
      // On web (Expo web) include credentials so cookies can be sent/received when CORS allows it
      credentials: Platform.OS === 'web' ? 'include' : (init as any).credentials,
      signal: controller.signal
    })
    const text = await res.text()
    const data = text ? JSON.parse(text) : null
    if (!res.ok) {
      throw new Error(data?.error || `Request failed: ${res.status}`)
    }
    return data
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      throw new Error(
        `Network request timed out after ${timeoutMs}ms. Ensure your device and PC are on the same Wi‑Fi and ${API_BASE_URL} is reachable.\n` +
          `Tip: Set EXPO_PUBLIC_API_URL in .env.development (e.g., http://<your_lan_ip>:3000).`
      )
    }
    throw e
  } finally {
    clearTimeout(t)
  }
}
