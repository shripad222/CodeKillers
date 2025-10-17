import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { SESSION_COOKIE, verifySession } from '@/lib/auth/jwt'

export default async function Home() {
  const token = cookies().get(SESSION_COOKIE)?.value
  const payload = token ? await verifySession(token) : null
  if (payload) redirect('/overview')
  redirect('/login')
}
