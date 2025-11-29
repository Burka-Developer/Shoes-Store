import { NextRequest, NextResponse } from "next/server"

// Legacy path: /api/auth/google/callback
// Redirect to the canonical path used by the client and Google Console: /api/auth/callback/google
export async function GET(req: NextRequest) {
  const url = req.nextUrl.clone()
  url.pathname = "/api/auth/callback/google"
  return NextResponse.redirect(url, { status: 307 })
}
