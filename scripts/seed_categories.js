// Seed apparel & footwear categories into the MySQL `categories` table.
// Usage (PowerShell): node scripts/seed_categories.js
// This script is standalone (doesn't import TypeScript modules) to avoid ESM/CommonJS issues.
// Reads standard MYSQL_* env vars OR DATABASE_URL.

// IMPORTANT: Ensure the database is reachable and the table `categories` exists with
// columns: id (PK auto-inc), name (varchar), is_active (tinyint/bool).

const mysql = require("mysql2/promise")

const categories = [
  // Apparel core
  "Accessories",
  "Gym Wear",
  "Hoodies",
  "Wedding Clothes",
  "Abayas",
  // Footwear
  "Slides / Slippers",
  "Loafers",
  "Pumps",
  "Court Shoes",
  "Ankle Boots",
  "Sneakers / Jogger",
  "Gents Shoes",
  "Imported Heels",
  // Bags / Misc / Clearance
  "Ladies Bags",
  "Export Leftover",
  "Brands Leftovers",
  "Bridal Heels",
  "Clearance Sales Articles",
]

function buildPool() {
  const { DATABASE_URL } = process.env
  if (DATABASE_URL && DATABASE_URL.startsWith("mysql://")) {
    const url = new URL(DATABASE_URL)
    const enableSsl = (process.env.local.MYSQL_SSL || "false").toLowerCase() === "true"
    return mysql.createPool({
      host: url.hostname,
      port: url.port ? Number(url.port) : 3306,
      database: url.pathname.replace(/^\//, ""),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      waitForConnections: true,
      connectionLimit: process.env.MYSQL_CONNECTION_LIMIT ? Number(process.env.MYSQL_CONNECTION_LIMIT) : 10,
      ssl: enableSsl ? { rejectUnauthorized: false } : undefined,
    })
  }
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD } = process.env
  if (!MYSQL_HOST || !MYSQL_DATABASE || !MYSQL_USER) {
    throw new Error("Missing MySQL env vars (MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER) or DATABASE_URL")
  }
  const enableSsl = (process.env.MYSQL_SSL || "false").toLowerCase() === "true"
  return mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT ? Number(MYSQL_PORT) : 3306,
    database: MYSQL_DATABASE,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    waitForConnections: true,
    connectionLimit: process.env.MYSQL_CONNECTION_LIMIT ? Number(process.env.MYSQL_CONNECTION_LIMIT) : 10,
    ssl: enableSsl ? { rejectUnauthorized: false } : undefined,
  })
}

async function safeQuery(pool, sql, params = []) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

async function run() {
  let pool
  try {
    pool = buildPool()
  } catch (e) {
    console.error("[seed] Pool init failed:", e.message)
    process.exit(1)
  }
  try {
    const existing = await safeQuery(pool, "SELECT name FROM categories")
    const existingSet = new Set((existing || []).map((r) => String(r.name).toLowerCase()))
    let inserted = 0
    for (const rawName of categories) {
      const name = rawName.trim()
      if (!name) continue
      if (existingSet.has(name.toLowerCase())) continue
      try {
        await safeQuery(pool, "INSERT INTO categories (name, is_active) VALUES (?, 1)", [name])
        inserted++
        existingSet.add(name.toLowerCase())
        console.log("[seed] inserted", name)
      } catch (e) {
        console.error("[seed] insert failed", name, e.message)
      }
    }
    const finalCount = existingSet.size
    console.log(`[seed] Category seed complete. Inserted ${inserted}. Distinct total now: ${finalCount}`)
    process.exit(0)
  } catch (e) {
    console.error("[seed] Seed error", e)
    process.exit(1)
  } finally {
    try { pool && (await pool.end()) } catch {}
  }
}

run()