import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { SESSION_COOKIE, verifySession } from '@/lib/auth/jwt'

export async function middleware(req: NextRequest) {
  // Simple CORS for development for /api routes so Expo (mobile/web) can call Next.js API from LAN
  const isApi = req.nextUrl.pathname.startsWith('/api/')
  if (isApi) {
    const origin = req.headers.get('origin') || ''
    // Preflight handling
    if (req.method === 'OPTIONS') {
      const pre = new NextResponse(null, { status: 204 })
      if (origin) pre.headers.set('Access-Control-Allow-Origin', origin)
      pre.headers.set('Vary', 'Origin')
      pre.headers.set('Access-Control-Allow-Credentials', 'true')
      pre.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
      pre.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie')
      return pre
    }

    // If Authorization: Bearer <token> is present and session cookie is missing, inject it
    const hasSessionCookie = !!req.cookies.get(SESSION_COOKIE)?.value
    const auth = req.headers.get('authorization') || req.headers.get('Authorization')
    const match = auth?.match(/^Bearer\s+(.+)$/i)
    if (!hasSessionCookie && match?.[1]) {
      const headers = new Headers(req.headers)
      headers.set('cookie', `${SESSION_COOKIE}=${match[1]}`)
      const nextRes = NextResponse.next({ request: { headers } })
      if (origin) nextRes.headers.set('Access-Control-Allow-Origin', origin)
      nextRes.headers.set('Vary', 'Origin')
      nextRes.headers.set('Access-Control-Allow-Credentials', 'true')
      nextRes.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
      nextRes.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie')
      return nextRes
    }

    const res = NextResponse.next()
    if (origin) res.headers.set('Access-Control-Allow-Origin', origin)
    res.headers.set('Vary', 'Origin')
    res.headers.set('Access-Control-Allow-Credentials', 'true')
    res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie')
    return res
  }

  const res = NextResponse.next()
  const token = req.cookies.get(SESSION_COOKIE)?.value
  const payload = token ? await verifySession(token) : null
  const isAuthed = !!payload

  const { pathname } = req.nextUrl
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/signup')
  const protectedRoots = ['/dashboard', '/overview', '/requests', '/inventory', '/donors', '/map', '/camps', '/impact']
  const isProtected = protectedRoots.some(p => pathname === p || pathname.startsWith(p + '/'))

  if (!isAuthed && isProtected) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    // Preserve original path and query so we can navigate back after login
    const original = req.nextUrl.clone()
    const originalPath = original.pathname
    const originalQuery = original.search
    const nextValue = originalQuery ? `${originalPath}${originalQuery}` : originalPath
    url.searchParams.set('next', nextValue)
    return NextResponse.redirect(url)
  }

  if (isAuthed && isAuthRoute) {
    const url = req.nextUrl.clone()
    url.pathname = '/overview'
    return NextResponse.redirect(url)
  }

  return res
}

export const config = {
  matcher: ['/api/:path*', '/dashboard/:path*', '/overview/:path*', '/requests/:path*', '/inventory/:path*', '/donors/:path*', '/map/:path*', '/camps/:path*', '/impact/:path*', '/login', '/signup']
}
