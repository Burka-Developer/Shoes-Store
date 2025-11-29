import { NextResponse } from "next/server"
import { checkRateLimit } from "@/lib/rate-limit"
import { sendContactEmail } from "@/lib/mail"
import { sendSmsContactNotification } from "@/lib/sms"

const MAX_LEN = 5000

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0]?.trim() || "local"
    const ok = await checkRateLimit(`contact:${ip}`, Number(process.env.CONTACT_RATE_LIMIT_PER_MIN || 10), 60)
    if (!ok) return NextResponse.json({ error: "Too many attempts" }, { status: 429 })

    const { name, email, subject, message } = await req.json().catch(() => ({}))
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }
    if (String(message).length > MAX_LEN) {
      return NextResponse.json({ error: "Message too long" }, { status: 400 })
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 })
    }

    await sendContactEmail({ fromName: name, fromEmail: email, subject, message })
    // Fire-and-forget SMS (do not block response)
    sendSmsContactNotification({ name, email, subject }).catch(() => {})
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Contact failed" }, { status: 500 })
  }
}
