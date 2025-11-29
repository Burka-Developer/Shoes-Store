import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

function buildTransport() {
  const host = process.env.SMTP_HOST
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const secure = (process.env.SMTP_SECURE || "false").toLowerCase() === "true"
  if (!host || !port || !user || !pass) return null
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } })
}

export async function GET() {
  const transport = buildTransport()
  if (!transport) {
    return NextResponse.json({ ok: true, configured: false, message: "SMTP not fully configured (host/port/user/pass)." })
  }
  try {
    const verified = await transport.verify()
    return NextResponse.json({ ok: true, configured: true, verified })
  } catch (e: any) {
    return NextResponse.json({ ok: false, configured: true, error: e?.message || String(e) }, { status: 500 })
  }
}

export const dynamic = "force-dynamic"