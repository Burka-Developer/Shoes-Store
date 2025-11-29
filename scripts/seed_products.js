// Seed initial products into the MySQL `products` table.
// Usage (PowerShell): node scripts/seed_products.js
// Mirrors style of seed_categories.js. Safe to run multiple times; skips existing by name.
// Requires table structure with columns:
// id (auto-inc PK), name (varchar), description (text), price (decimal/number), original_price (decimal nullable),
// category_id (int nullable FK), images (text/json), features (text/json), specifications (text/json),
// brand (varchar nullable), in_stock (tinyint), stock_quantity (int), badge (varchar nullable), created_at (timestamp default)

const mysql = require("mysql2/promise")

// Basic demo seed data (footwear-focused)
const products = [
  {
    name: "Classic Leather Loafers",
    description: "Genuine leather loafers with cushioned insole.",
    price: 129,
    original_price: 159,
    category: "Loafers",
    images: ["/products/shoe2.jpg"],
    features: ["Leather upper", "Padded footbed", "Slip-on"],
    specifications: { material: "Leather", sizes: [40,41,42,43], color: "Brown" },
    brand: "Shoe Club",
    in_stock: true,
    stock_quantity: 40,
    badge: "Best Seller",
  },
  {
    name: "Premium Running Sneakers",
    description: "Breathable mesh runner with responsive cushioning.",
    price: 159,
    original_price: 189,
    category: "Sneakers / Joggers",
    images: ["/products/shoe6.jpg"],
    features: ["EVA midsole", "Breathable mesh", "Reflective"],
    specifications: { material: "Mesh", sizes: [38,39,40,41], color: "White" },
    brand: "Shoe Club",
    in_stock: true,
    stock_quantity: 60,
    badge: "New",
  },
  {
    name: "Elegant Bridal Heels",
    description: "Crystal-embellished bridal heels with comfort insole.",
    price: 199,
    original_price: 249,
    category: "Bridal Heels",
    images: ["/products/shoe3.jpg"],
    features: ["Crystal strap", "Cushioned footbed"],
    specifications: { sizes: [36,37,38,39,40], heel: "9cm", color: "Ivory" },
    brand: "Shoe Club",
    in_stock: true,
    stock_quantity: 25,
    badge: "Limited",
  },
  {
    name: "Ladies Bag Minimal Taupe",
    description: "Structured minimal handbag ideal for daily style.",
    price: 199,
    original_price: 249,
    category: "Ladies Bags",
    images: ["/products/bag_minimal_taupe.jpg"],
    features: ["Detachable strap", "Matte finish"],
    specifications: { material: "Vegan Leather", width: "26cm", height: "18cm", depth: "9cm" },
    brand: "UrbanMod",
    in_stock: true,
    stock_quantity: 75,
    badge: null,
  },
]

function buildPool() {
  const { DATABASE_URL } = process.env
  if (DATABASE_URL && DATABASE_URL.startsWith("mysql://")) {
    const url = new URL(DATABASE_URL)
    const enableSsl = (process.env.MYSQL_SSL || "false").toLowerCase() === "true"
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

async function getCategoryId(pool, name) {
  const rows = await safeQuery(pool, "SELECT id FROM categories WHERE LOWER(name)=LOWER(?) LIMIT 1", [name])
  return rows && rows.length ? rows[0].id : null
}

async function run() {
  let pool
  try {
    pool = buildPool()
  } catch (e) {
    console.error("[seed_products] Pool init failed:", e.message)
    process.exit(1)
  }
  try {
    const existingRows = await safeQuery(pool, "SELECT name FROM products")
    const existing = new Set(existingRows.map(r => String(r.name).toLowerCase()))
    let inserted = 0

    for (const p of products) {
      if (existing.has(p.name.toLowerCase())) {
        console.log("[seed_products] skip existing", p.name)
        continue
      }
      const categoryId = await getCategoryId(pool, p.category)
      if (!categoryId) {
        console.warn(`[seed_products] missing category '${p.category}' - product '${p.name}' will have NULL category_id`)
      }
      try {
        const res = await safeQuery(
          pool,
          `INSERT INTO products (name, description, price, original_price, category_id, images, features, specifications, brand, in_stock, stock_quantity, badge)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.name,
            p.description,
            p.price,
            p.original_price ?? null,
            categoryId,
            JSON.stringify(p.images),
            JSON.stringify(p.features),
            JSON.stringify(p.specifications),
            p.brand ?? null,
            p.in_stock ? 1 : 0,
            p.stock_quantity,
            p.badge,
          ]
        )
        inserted++
        existing.add(p.name.toLowerCase())
        console.log("[seed_products] inserted", p.name)
      } catch (e) {
        console.error("[seed_products] insert failed", p.name, e.message)
      }
    }

    console.log(`[seed_products] Complete. Inserted ${inserted}. Total distinct now: ${existing.size}`)
    process.exit(0)
  } catch (e) {
    console.error("[seed_products] Seed error", e)
    process.exit(1)
  } finally {
    try { pool && (await pool.end()) } catch {}
  }
}

run()
