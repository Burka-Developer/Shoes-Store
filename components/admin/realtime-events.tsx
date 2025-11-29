"use client"

import { useEffect } from "react"
import { useSWRConfig } from "swr"

// Central SSE listener for admin real-time events.
// On events we mutate SWR caches so UI refreshes instantly without waiting for polling.
export function AdminRealtimeEvents() {
  const { mutate } = useSWRConfig()
  useEffect(() => {
    const es = new EventSource("/api/admin/events")
    es.onmessage = (e) => {
      if (!e.data) return
      let evt: any
      try { evt = JSON.parse(e.data) } catch { return }
      const type = evt?.type
      if (!type) return
      // Mutate stats & recent orders broadly for order/product changes
      if (type === "order.created") {
        mutate("/api/admin/stats/summary")
        mutate("/api/admin/orders/recent")
        // Optionally mutate paginated orders keys
        mutate((key: string) => key.startsWith("/api/admin/orders?page"), undefined, { revalidate: true })
      } else if (type === "product.updated" || type === "product.deleted" || type === "product.image.uploaded") {
        mutate("/api/admin/stats/summary")
      } else if (type === "category.image.uploaded") {
        // Could trigger category list refresh if using SWR elsewhere
        mutate((key: string) => key.includes("/api/categories"), undefined, { revalidate: true })
      } else if (type === "customer.created" || type === "customer.updated" || type === "customer.deleted") {
        mutate((key: string) => key.startsWith("/api/admin/customers?page"), undefined, { revalidate: true })
      }
    }
    es.onerror = () => {
      // Let browser auto-retry; could implement backoff if needed
    }
    return () => { es.close() }
  }, [mutate])
  return null
}
