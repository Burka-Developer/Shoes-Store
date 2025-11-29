import { NextRequest, NextResponse } from "next/server"

/**
 * Canonical Google OAuth2 popup callback.
 * Must match the redirect URI configured in Google Cloud: /api/auth/callback/google
 */
export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams
    const code = params.get("code")
    const state = params.get("state")
    const error = params.get("error")

    if (error) return errorScript(error, 400)
    if (!code) return errorScript("No authorization code", 400)

    // CSRF state check
    const cookieStatePrimary = req.cookies.get("google_oauth_state")?.value
    const cookieStateHost = req.cookies.get("google_oauth_state_host")?.value
    const cookieState = cookieStatePrimary || cookieStateHost || null
    if (!state || !cookieState) return errorScript("State missing", 400)
    if (state !== cookieState) {
      console.error('[google-callback] State mismatch', { received: state, cookieState })
      return errorScript("State mismatch", 400)
    }

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return errorScript("Server not configured", 500)

  // Prefer configured base to ensure exact match with Google Console (handles www vs apex)
  const baseEnv = process.env.NEXT_PUBLIC_BASE_URL
  const base = (typeof baseEnv === 'string' && baseEnv.length > 0 ? baseEnv : req.nextUrl.origin).replace(/\/$/, '')
  const redirectUri = `${base}/api/auth/callback/google`
    const body = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    })

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    })
    const raw = await tokenRes.text()
    let json: any = {}
    try { json = JSON.parse(raw) } catch { json = { parseError: true, raw } }
    if (!tokenRes.ok) {
      // Surface Google's error fields to aid diagnosis (e.g., redirect_uri_mismatch, invalid_client)
      const err = typeof json.error === 'string' ? json.error : 'unknown'
      const desc = typeof json.error_description === 'string' ? json.error_description : ''
      console.error("[google-callback] Token exchange failed", { status: tokenRes.status, error: err, desc })
      return errorScript(`Token endpoint ${tokenRes.status}${err ? ": " + err : ""}`, 400)
    }
    if (!json.id_token) return errorScript("No ID token received", 400)

    const idToken = String(json.id_token).replace(/'/g, "\\'")
    // Post back to any opener; parent will enforce origin on receipt
    return new NextResponse(
      `<script>(function(){try{if(window.opener){window.opener.postMessage({type:'google_auth_success',id_token:'${idToken}'},'*');} }finally{window.close();}})();</script>`,
      { status: 200, headers: { "Content-Type": "text/html" } },
    )
  } catch (e) {
    return errorScript("Authentication failed", 500)
  }
}

function errorScript(message: string, status: number) {
  const safe = message.replace(/'/g, "\\'")
  return new NextResponse(
    `<script>window.opener?.postMessage({type:'google_auth_error',error:'${safe}'},'*');window.close();</script>`,
    { status, headers: { "Content-Type": "text/html" } },
  )
}
