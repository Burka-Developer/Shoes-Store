// Basic endpoint smoke tests. Run with: node scripts/test_endpoints.js
// Uses built-in fetch (Node >=18). Set BASE_URL or defaults to http://localhost:3000
// Exits non‑zero if any critical endpoint fails hard (network) but tolerates 4xx where expected.

const BASE = process.env.BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

const tests = [
  { name: 'Health', path: '/api/health', expect: 200 },
  { name: 'DB Health', path: '/api/health/db', expect: 200, optional: true },
  { name: 'Products (list)', path: '/api/products', expect: 200 },
  { name: 'Categories', path: '/api/categories', expect: 200, optional: true },
  { name: 'Contact (method check)', path: '/api/contact', method: 'OPTIONS', expect: 200, optional: true },
  { name: 'Auth signup rate limit probe', path: '/api/auth/signup', method: 'OPTIONS', expect: 200 },
]

const jsonEndpoints = new Set(['/api/products'])

async function run() {
  console.log(`[test] Running ${tests.length} endpoint checks against ${BASE}`)
  const results = []
  for (const t of tests) {
    const url = BASE.replace(/\/$/, '') + t.path
    const method = t.method || 'GET'
    const started = Date.now()
    try {
      const res = await fetch(url, { method, headers: { 'Accept': 'application/json' } })
      const ms = Date.now() - started
      let bodySummary = ''
      if (jsonEndpoints.has(t.path)) {
        try {
          const data = await res.json()
          if (Array.isArray(data)) bodySummary = ` (array length ${data.length})`
          else if (data && typeof data === 'object') bodySummary = ` (keys: ${Object.keys(data).slice(0,6).join(',')})`
        } catch {}
      }
      const ok = res.status === t.expect || (t.optional && res.status >= 200 && res.status < 600)
      console.log(`[test] ${t.name}: ${res.status} in ${ms}ms${bodySummary}${ok ? '' : ' <-- unexpected status'}`)
      results.push({ name: t.name, status: res.status, ms, ok })
    } catch (e) {
      console.error(`[test] ${t.name}: network error`, e.message)
      results.push({ name: t.name, status: 0, ms: 0, ok: false, error: e.message })
    }
  }
  const fails = results.filter(r => !r.ok)
  console.log('\n[test] Summary:')
  for (const r of results) {
    console.log(` - ${r.name}: ${r.status}${r.ok ? '' : ' (FAIL)'}`)
  }
  if (fails.length) {
    console.error(`\n[test] ${fails.length} failed endpoint(s). Exit 1.`)
    process.exit(1)
  } else {
    console.log('\n[test] All required endpoints passed.')
    process.exit(0)
  }
}

run()
