import { NextResponse } from "next/server"
import { checkRateLimit } from "@/lib/rate-limit"
import { sendPasswordResetEmail } from "@/lib/mail"
import { SignJWT } from "jose"
import { query } from "@/lib/db"
import { hashPassword } from "@/lib/auth"

const ISSUER = "108-ecommerce"

async function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("Missing JWT_SECRET environment variable")
  return new TextEncoder().encode(secret)
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0]?.trim() || "local"
    const ok = await checkRateLimit(`auth:admin-forgot:${ip}`, Number(process.env.AUTH_RATE_LIMIT_PER_MIN || 10), 60)
    if (!ok) return NextResponse.json({ error: "Too many attempts" }, { status: 429 })

    const { email } = await req.json().catch(() => ({}))
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 })

    // For security: never use hard-coded fallback credentials.
    // If admin credentials are not configured, respond generically without sending anything.
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase()
    if (!adminEmail) {
      // Silently succeed to avoid account enumeration.
      return NextResponse.json({ ok: true })
    }

    if (email.toLowerCase() !== adminEmail.toLowerCase()) {
      // Do not reveal non-match; respond OK regardless.
      return NextResponse.json({ ok: true })
    }
    // Generate one-time admin reset token (shorter expiry)
    const secret = await getJwtSecret()
    const token = await new SignJWT({ type: "admin-reset", sub: adminEmail })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer(ISSUER)
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(secret)

    const origin = (() => {
      try { const u = new URL(req.url); return `${u.protocol}//${u.host}` } catch { return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000" }
    })()

    const link = `${origin}/admin/auth?adminResetToken=${encodeURIComponent(token)}`
    await sendPasswordResetEmail(adminEmail, link, "Admin")
    return NextResponse.json({ ok: true, sent: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Request failed" }, { status: 500 })
  }
}
