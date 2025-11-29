## E‑commerce App (Next.js) – Setup & Operations

This project is a Next.js 14 App Router e‑commerce template with MySQL, email (SMTP), and optional Twilio SMS/WhatsApp notifications.

### Quick start

1. Install deps
   - pnpm i (or npm ci)
2. Copy `.env.local` and fill secrets (see ENVIRONMENT.md)
3. Run dev server
   - pnpm dev (or npm run dev)

### Health checks

- App: GET `/api/health`
- DB: GET `/api/health/db` (requires MySQL env)
- Email: GET `/api/email/health` (verifies SMTP transporter)

You can also run a basic smoke test suite:

```
pnpm run test:endpoints
```

### Email deliverability tips

If emails work locally but land in spam or get rejected in production, review:

- Use a real domain mailbox (or a reputable transactional provider like SendGrid, Mailgun, SES). Avoid free webmail for production if possible.
- Set SPF and DKIM records for your domain. Many providers guide you through this automatically.
- Use a recognizable `From:` (e.g. `"108 Store" <no-reply@yourdomain.com>`). Keep the domain consistent with your site.
- Keep HTML simple. Avoid image‑only emails; include meaningful text and a plain‑text alternative when possible.
- Warm up IP/sender gradually. Avoid sending large bursts from a brand‑new domain/IP.
- Monitor bounces and complaints. Rotate or pause sending if provider flags issues.
- For Gmail specifically: if using an @gmail.com address, enable 2FA and use an App Password as `SMTP_PASS`.

Troubleshooting:

- Call `/api/email/health` and check `{ verified: true }`.
- Temporarily enable server logs and inspect SMTP responses.
- Try another mailbox recipient to rule out recipient filters.
- If still blocked, switch to a transactional provider and use their SMTP/API credentials.

### Twilio notifications (optional)

- Provide either `TWILIO_ACCOUNT_SID`+`TWILIO_AUTH_TOKEN` or `TWILIO_API_KEY_SID`+`TWILIO_API_KEY_SECRET`.
- For SMS, set `TWILIO_SMS_FROM` (E.164) or `TWILIO_MESSAGING_SERVICE_SID` and `ADMIN_SMS_TO`.
- For WhatsApp, ensure your `TWILIO_WHATSAPP_NUMBER` (or Messaging Service) is approved for the WhatsApp channel and set `ADMIN_WHATSAPP_NUMBER`.
- The library implements limited retry/backoff on 5xx provider errors.

### Seeding categories

Use the standalone Node script (works on Windows PowerShell):

```
node scripts/seed_categories.js
```

It reads `DATABASE_URL` or `MYSQL_*` env vars and inserts missing category rows.

### More environment details

See `ENVIRONMENT.md` for a full reference of required and optional variables.
