import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '@/lib/supabase/server'
import { signSession } from '@/lib/auth/jwt'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) return NextResponse.json({ error: 'email and password required' }, { status: 400 })

    const admin = supabaseAdmin()
    const { data: user, error } = await admin
      .from('users')
      .select('id, email, role, password_hash')
      .eq('email', email)
      .maybeSingle()
    if (error) throw error
    if (!user) return NextResponse.json({ error: 'invalid credentials' }, { status: 401 })

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return NextResponse.json({ error: 'invalid credentials' }, { status: 401 })

    const token = await signSession({ sub: user.id, email: user.email, role: user.role as any })
    // Return the JWT token and minimal user info for mobile clients to store
    return NextResponse.json({ token, user: { id: user.id, email: user.email, role: user.role } })
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'failed' }, { status: 500 })
  }
}
