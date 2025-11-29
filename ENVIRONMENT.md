## Environment Variables Reference

This project relies on several environment variables for security, third-party integrations, and optional features. Configure these in a `.env.local` file (never commit secrets) or via your hosting provider.

### Core Security
- `JWT_SECRET` (required for auth/session; without it admin/user auth will fail)
- `ALWAYS_LOGOUT_ON_LOAD` (dev helper: set `true` to clear session every navigation; avoid in production)

### Admin Credentials (optional, but recommended)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

If either is missing, the `/api/auth/admin-forgot` endpoint will silently succeed without emailing credentials.

### Demo Mode Toggles
- `DEMO_AUTH_ENABLED` ("true" enables demo users & bypasses DB persistence in some routes)
- `API_LOG_PRODUCTS` ("true" to log product API diagnostics in production)

### Rate Limiting
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
If absent, in-memory rate limiting is used (per instance only).

### Database (MySQL)
Either provide `DATABASE_URL` (mysql://user:pass@host:3306/db) or discrete vars:
- `MYSQL_HOST`
- `MYSQL_PORT`
- `MYSQL_DATABASE`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- `MYSQL_SSL` ("true" to enable SSL, skipped locally)
- `MYSQL_CONNECTION_LIMIT` (optional pool size)

### SMTP / Email
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE` ("true" for TLS/SSL)
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM` (e.g. `"Store Name" <no-reply@example.com>`)
- `ORDER_NOTIFY_TO` (override recipient for order notifications)

### Authentication Flows
- `AUTH_RATE_LIMIT_PER_MIN` (numeric; defaults in code if missing)

### Google OAuth / Sign-In
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
Or use `NEXT_PUBLIC_GOOGLE_CLIENT_ID` for client-only flows. Both required for full OAuth popup.

### PayTabs / Payment Integrations
- `PAYTABS_SERVER_KEY`
- `NEXT_PUBLIC_PAYTABS_PROFILE_ID`
- `PAYMENT_RATE_LIMIT_PER_MIN` (numeric)
- Additional method-specific keys: `TABBY_SECRET_KEY`, `TABBY_MERCHANT_CODE`, `TAMARA_SECRET_KEY`

### Twilio (SMS / WhatsApp)
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN` OR (`TWILIO_API_KEY_SID` + `TWILIO_API_KEY_SECRET`)
- `TWILIO_SMS_FROM` (E.164 number) or `TWILIO_MESSAGING_SERVICE_SID`
- `ADMIN_SMS_TO` (destination number)
- `TWILIO_WHATSAPP_NUMBER` (WhatsApp sender)
- `ADMIN_WHATSAPP_NUMBER`
- `TWILIO_MESSAGING_SERVICE_SID` (shared with SMS send if using a service)

### Upload Limits
- `MAX_UPLOAD_BYTES` (defaults to 5MB if unset)

### Misc
- `NEXT_PUBLIC_BASE_URL` (used for constructing absolute links in emails/webhooks)
- `WHATSAPP_FORMAT` ("json" default)

### Recommended Minimum for Production
```
JWT_SECRET=your-long-random-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=changeMeNow!
MYSQL_HOST=127.0.0.1
MYSQL_DATABASE=shop
MYSQL_USER=shopuser
MYSQL_PASSWORD=superSecret
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey_or_username
SMTP_PASS=secret
SMTP_FROM="108 Store" <no-reply@example.com>
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
PAYTABS_SERVER_KEY=...
NEXT_PUBLIC_PAYTABS_PROFILE_ID=...
JWT_SECRET=...
```

Keep secrets out of version control. Rotate credentials periodically. Avoid hard-coded fallback passwords (removed in latest revision).
