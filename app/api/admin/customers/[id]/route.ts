import { NextResponse } from "next/server"
import { getAuthFromCookies } from "@/lib/auth"
import { query } from "@/lib/db"
import { emitEvent } from "@/lib/events"

// PATCH /api/admin/customers/[id]
// Body: { name?, phone?, active? }
export async function PATCH(req: Request, ctx: { params: { id: string } }) {
  const auth = await getAuthFromCookies()
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const id = Number(ctx.params.id)
  if (!id || Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const fields: string[] = []
  const params: any[] = []

  if (body.name && typeof body.name === 'string' && body.name.trim()) {
    fields.push("name = ?")
    params.push(body.name.trim())
  }
  if (body.phone && typeof body.phone === 'string') {
    fields.push("phone = ?")
    params.push(body.phone.trim())
  }
  if (typeof body.active === 'boolean') {
    // Map active toggle to is_verified (since users table has no is_active column)
    fields.push("is_verified = ?")
    params.push(body.active ? 1 : 0)
  }

  if (!fields.length) {
    return NextResponse.json({ error: "No valid fields" }, { status: 400 })
  }

  params.push(id)

  try {
    // Role filter: treat role 'user' as customer
    await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ? AND role = 'user'`, params)
    emitEvent('customer.updated', { id, fields: fields.map(f => f.split(' ')[0]) })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error('[admin/customers] update error', e)
    return NextResponse.json({ error: e?.message || 'Failed to update customer' }, { status: 500 })
  }
}

// DELETE /api/admin/customers/[id]
// Performs a soft delete (deactivate)
export async function DELETE(req: Request, ctx: { params: { id: string } }) {
  const auth = await getAuthFromCookies()
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const id = Number(ctx.params.id)
  if (!id || Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 })
  }
  try {
    // Soft delete simulation: mark is_verified = 0
    await query(`UPDATE users SET is_verified = 0 WHERE id = ? AND role = 'user'`, [id])
    emitEvent('customer.deleted', { id })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error('[admin/customers] delete error', e)
    return NextResponse.json({ error: e?.message || 'Failed to delete customer' }, { status: 500 })
  }
}
