import { NextResponse } from "next/server"
import { query } from "@/lib/db"
import { requireAdmin } from "@/lib/auth"
import { emitEvent } from "@/lib/events"
import { demoProducts, demoCategories } from "@/lib/demo-data"

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    const { params } = context
    const id = Number(params.id)
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    if (process.env.DEMO_AUTH_ENABLED === "true") {
      const categoryMap = new Map(demoCategories.map((c: any) => [c.id, c.name]))
      const product = demoProducts.find((p: any) => p.id === id)
      if (!product) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 })
      }

      let images: any = []
      let features: any = []
      let specifications: any = {}
      try {
        images = Array.isArray(product.images) ? product.images : JSON.parse(product.images || "[]")
      } catch {}
      try {
        features = Array.isArray(product.features) ? product.features : JSON.parse(product.features || "[]")
      } catch {}
      try {
        specifications =
          typeof product.specifications === "object" && product.specifications !== null
            ? product.specifications
            : JSON.parse(product.specifications || "{}")
      } catch {}

      return NextResponse.json({
        product: {
          ...product,
          images,
          features,
          specifications,
          category_name: categoryMap.get(product.category_id) || null,
        },
      })
    }

    const rows = await query<any[]>(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?
       LIMIT 1`,
      [id],
    )

    if (!rows || rows.length === 0) {
      // Dev fallback: if no DB record, attempt demo products so product pages work locally
      if (process.env.NODE_ENV !== "production") {
        const categoryMap = new Map(demoCategories.map((c: any) => [c.id, c.name]))
        const demo = demoProducts.find((p: any) => p.id === id)
        if (demo) {
          let images: any = []
          let features: any = []
          let specifications: any = {}
          try { images = Array.isArray(demo.images) ? demo.images : JSON.parse(demo.images || "[]") } catch {}
          try { features = Array.isArray(demo.features) ? demo.features : JSON.parse(demo.features || "[]") } catch {}
          try {
            specifications = typeof demo.specifications === "object" && demo.specifications !== null ? demo.specifications : JSON.parse(demo.specifications || "{}")
          } catch {}
          return NextResponse.json({
            product: {
              ...demo,
              images,
              features,
              specifications,
              category_name: categoryMap.get(demo.category_id) || null,
            },
          })
        }
      }
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const product = rows[0]
    let images: any = []
    let features: any = []
    let specifications: any = {}
    try {
      images = Array.isArray(product.images) ? product.images : JSON.parse(product.images || "[]")
    } catch {}
    try {
      features = Array.isArray(product.features) ? product.features : JSON.parse(product.features || "[]")
    } catch {}
    try {
      specifications =
        typeof product.specifications === "object" && product.specifications !== null
          ? product.specifications
          : JSON.parse(product.specifications || "{}")
    } catch {}

    return NextResponse.json({
      product: {
        ...product,
        images,
        features,
        specifications,
        // Ensure category_name is present for client breadcrumb/meta
        category_name: product.category_name ?? null,
      },
    })
  } catch (e: any) {
    try {
      console.error(`[api/products/${context.params?.id}] error:`, e?.message || e)
    } catch {
      console.error(`[api/products] error:`, e?.message || e)
    }
    // Fallbacks on unexpected errors
    if (process.env.DEMO_AUTH_ENABLED === "true" || process.env.NODE_ENV !== "production") {
      const idNum = Number(context.params?.id)
      const categoryMap = new Map(demoCategories.map((c: any) => [c.id, c.name]))
      const demo = demoProducts.find((p: any) => p.id === idNum)
      if (demo) {
        let images: any = []
        let features: any = []
        let specifications: any = {}
        try { images = Array.isArray(demo.images) ? demo.images : JSON.parse(demo.images || "[]") } catch {}
        try { features = Array.isArray(demo.features) ? demo.features : JSON.parse(demo.features || "[]") } catch {}
        try {
          specifications = typeof demo.specifications === "object" && demo.specifications !== null ? demo.specifications : JSON.parse(demo.specifications || "{}")
        } catch {}
        return NextResponse.json({
          product: {
            ...demo,
            images,
            features,
            specifications,
            category_name: categoryMap.get(demo.category_id) || null,
          },
        })
      }
    }
    // Avoid hard 500s; surface as not found for client UX
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const params = await context.params
  const id = Number(params.id)
  const updates = await req.json()

  if (process.env.DEMO_AUTH_ENABLED === "true") {
    // In demo mode we don't persist to DB
    return NextResponse.json({ ok: true })
  }

  const fields: string[] = []
  const values: any[] = []

  const map: Record<string, string> = {
    name: "name",
    description: "description",
    price: "price",
    originalPrice: "original_price",
    categoryId: "category_id",
    brand: "brand",
    inStock: "in_stock",
    stockQuantity: "stock_quantity",
    badge: "badge",
  }

  for (const [k, v] of Object.entries(updates)) {
    if (k === "images" || k === "features" || k === "specifications") {
      fields.push(`${k} = ?`)
      values.push(JSON.stringify(v))
    } else if (map[k]) {
      fields.push(`${map[k]} = ?`)
      values.push(k === "inStock" ? (v ? 1 : 0) : v)
    }
  }

  if (!fields.length) return NextResponse.json({ ok: true })

  await query(`UPDATE products SET ${fields.join(", ")} WHERE id = ?`, [...values, id])
  emitEvent("product.updated", { id, fields: Object.keys(updates) })
  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const params = await context.params
  const id = Number(params.id)
  if (process.env.DEMO_AUTH_ENABLED === "true") {
    return NextResponse.json({ ok: true })
  }
  await query("DELETE FROM products WHERE id = ?", [id])
  emitEvent("product.deleted", { id })
  return NextResponse.json({ ok: true })
}
