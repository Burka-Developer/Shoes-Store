import type { OrderEmailPayload } from "./mail"
import { formatMessage } from "./whatsapp"

async function postWithRetry(url: string, params: URLSearchParams, auth: string, maxRetries = 2) {
  let attempt = 0
  let lastErrorText = ""
  while (true) {
    const ac = new AbortController()
    const timer = setTimeout(() => ac.abort(), 8000) // 8s network timeout
    let res: Response
    try {
      res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        cache: "no-store",
        signal: ac.signal,
      })
    } catch (err: any) {
      clearTimeout(timer)
      // Network failure/timeout: retry if attempts remain
      if (attempt < maxRetries) {
        const delay = 250 * Math.pow(2, attempt)
        await new Promise((r) => setTimeout(r, delay))
        attempt++
        continue
      }
      return { ok: false, res: new Response(null, { status: 599 }), errorText: String(err?.message || err) }
    } finally {
      clearTimeout(timer)
    }
    if (res.ok) {
      return { ok: true, res }
    }
    // Retry only on 5xx
    if (res.status >= 500 && res.status <= 599 && attempt < maxRetries) {
      lastErrorText = await res.text().catch(() => "")
      const delay = 250 * Math.pow(2, attempt) // 250ms, 500ms
      await new Promise((r) => setTimeout(r, delay))
      attempt++
      continue
    }
    const errorText = await res.text().catch(() => "")
    return { ok: false, res, errorText }
  }
}

// Send plain SMS via Twilio's Messages API
// Env options:
// - TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN (default)
// - or TWILIO_API_KEY_SID + TWILIO_API_KEY_SECRET (preferred)
// - One of: TWILIO_MESSAGING_SERVICE_SID or TWILIO_SMS_FROM (E.164, e.g., +15551234567)
// - ADMIN_SMS_TO (E.164)
export async function sendSmsOrderNotification(order: OrderEmailPayload) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const apiKeySid = process.env.TWILIO_API_KEY_SID
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET
  const fromNumber = process.env.TWILIO_SMS_FROM?.trim()
  const toNumber = process.env.ADMIN_SMS_TO?.trim()
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim()

  if (!accountSid || (!authToken && !(apiKeySid && apiKeySecret))) {
    console.log("[sms] Twilio credentials missing; skipping SMS notify.")
    return { ok: true, dev: true }
  }
  if (!toNumber || (!fromNumber && !messagingServiceSid)) {
    console.log("[sms] SMS env not fully configured (need ADMIN_SMS_TO and From or MessagingServiceSid); skipping.")
    return { ok: true, dev: true }
  }

  const bodyText = formatMessage(order) // reuse compact formatting if set

  const apiUrl = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`
  const basicUser = (apiKeySid || accountSid) as string
  const basicPass = (apiKeySecret || authToken) as string
  const auth = Buffer.from(`${basicUser}:${basicPass}`).toString("base64")

  const params = new URLSearchParams({ To: toNumber, Body: bodyText })
  if (messagingServiceSid) {
    params.set("MessagingServiceSid", messagingServiceSid)
  } else if (fromNumber) {
    params.set("From", fromNumber)
  }

  const start = Date.now()
  const result = await postWithRetry(apiUrl, params, auth)
  const ms = Date.now() - start
  if (!result.ok) {
    console.error("[sms] Twilio SMS failed", { status: result.res.status, ms, error: result.errorText?.slice(0,400) })
    return { ok: false, status: result.res.status, errorText: result.errorText }
  }
  const data = (await result.res.json().catch(() => null)) as any
  console.log("[sms] Twilio SMS sent", { sid: data?.sid, ms, chars: bodyText.length })
  return { ok: true, sid: data?.sid }
}

// Generic contact form SMS notifier (minimal body)
export async function sendSmsContactNotification(payload: { name: string; email: string; subject: string }) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const apiKeySid = process.env.TWILIO_API_KEY_SID
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET
  const fromNumber = process.env.TWILIO_SMS_FROM?.trim()
  const toNumber = process.env.ADMIN_SMS_TO?.trim()
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim()

  if (!accountSid || (!authToken && !(apiKeySid && apiKeySecret))) return { ok: true, dev: true }
  if (!toNumber || (!fromNumber && !messagingServiceSid)) return { ok: true, dev: true }

  const bodyText = `Contact: ${payload.name} (${payload.email}) — ${payload.subject}`.slice(0, 150)
  const apiUrl = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`
  const basicUser = (apiKeySid || accountSid) as string
  const basicPass = (apiKeySecret || authToken) as string
  const auth = Buffer.from(`${basicUser}:${basicPass}`).toString("base64")
  const params = new URLSearchParams({ To: toNumber, Body: bodyText })
  if (messagingServiceSid) params.set("MessagingServiceSid", messagingServiceSid)
  else if (fromNumber) params.set("From", fromNumber)
  const start = Date.now()
  const result = await postWithRetry(apiUrl, params, auth)
  const ms = Date.now() - start
  if (!result.ok) {
    console.error("[sms] Contact SMS failed", { status: result.res.status, ms, error: result.errorText?.slice(0,300) })
    return { ok: false, status: result.res.status }
  }
  const data = await result.res.json().catch(() => null) as any
  console.log("[sms] Contact SMS sent", { sid: data?.sid, ms })
  return { ok: true, sid: data?.sid }
}
