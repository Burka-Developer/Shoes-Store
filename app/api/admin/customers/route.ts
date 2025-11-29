import { NextResponse } from "next/server"
import { getAuthFromCookies } from "@/lib/auth"
import { query } from "@/lib/db"
import { emitEvent } from "@/lib/events"

// GET /api/admin/customers
// Query params: page, pageSize, q
export async function GET(req: Request) {
  const auth = await getAuthFromCookies()
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get("page") || 1))
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 25)))
  const q = (searchParams.get("q") || "").trim()

  // NOTE: Schema has only roles 'user' and 'admin'. Treat 'user' as customer.
  const where: string[] = ["u.role = 'user'"]
  const params: any[] = []

  if (q) {
    where.push("(name LIKE ? OR email LIKE ? OR phone LIKE ?)")
    params.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }

  const whereSql = `WHERE ${where.join(" AND ")}`
  const offset = (page - 1) * pageSize

  try {
    const countRows = await query<Array<{ cnt: number }>>(
      `SELECT COUNT(*) as cnt FROM users u ${whereSql}`,
      params,
    )
    const total = countRows?.[0]?.cnt || 0

    const rows = await query<Array<any>>(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.is_verified,
              u.created_at,
              COALESCE(stats.total_orders,0) as total_orders,
              COALESCE(stats.total_spent,0) as total_spent
       FROM users u
       LEFT JOIN (
         SELECT o.user_id, COUNT(*) as total_orders, SUM(o.total) as total_spent
         FROM orders o
         GROUP BY o.user_id
       ) stats ON stats.user_id = u.id
       ${whereSql}
       ORDER BY u.created_at DESC
       LIMIT ${pageSize} OFFSET ${offset}`,
      params,
    )

    const data = rows.map((r) => ({
      id: r.id,
      name: r.name || "Customer",
      email: r.email || "",
      phone: r.phone || "",
      role: r.role || "user",
      active: r.is_verified === 1,
      totalOrders: Number(r.total_orders || 0),
      totalSpent: Number(r.total_spent || 0),
      createdAt: typeof r.created_at === 'string' ? r.created_at : new Date(r.created_at).toISOString(),
      updatedAt: typeof r.created_at === 'string' ? r.created_at : new Date(r.created_at).toISOString(), // no updated_at column
      lastLoginAt: null,
    }))

    return NextResponse.json({ data, page, pageSize, total })
  } catch (e: any) {
    console.error('[admin/customers] list error', e)
    return NextResponse.json({ error: e?.message || 'Failed to load customers' }, { status: 500 })
  }
}
