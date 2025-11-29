import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getSessionUser } from "@/lib/auth"

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }
  const cookieStore = await cookies()
  const hasState = Boolean(cookieStore.get('google_oauth_state')?.value)
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || null
  const base = typeof process.env.NEXT_PUBLIC_BASE_URL === 'string' ? process.env.NEXT_PUBLIC_BASE_URL : 'http://localhost:3000'
  const redirectUri = `${base.replace(/\/$/, '')}/api/auth/callback/google`
  const sessionUser = await getSessionUser()
  return NextResponse.json({
    clientIdPresent: Boolean(clientId),
    clientId,
    redirectUri,
    stateCookiePresent: hasState,
    sessionUser,
    note: 'If clientIdPresent=true and redirectUri matches Google Console, popup flow should work.'
  })
}