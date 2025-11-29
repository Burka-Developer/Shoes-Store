"use client"

import { useMemo } from "react"
import { useReviews } from "@/components/reviews-provider"

export function RatingSummary({ productId }: { productId: number }) {
  const { getProductReviews } = useReviews()
  const { average, count, dist } = useMemo(() => {
    const reviews = getProductReviews(productId)
    const c = reviews.length
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    const avg = c ? Math.round((sum / c) * 10) / 10 : 0
    const buckets: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    for (const r of reviews) {
      const key = Math.max(1, Math.min(5, Math.round(r.rating)))
      buckets[key]++
    }
    return { average: avg, count: c, dist: buckets }
  }, [productId, getProductReviews])

  const maxBar = Math.max(1, ...Object.values(dist))

  return (
    <div className="rounded-xl border bg-background p-5 lg:p-6">
      <h3 className="text-base font-semibold mb-4">Average rating</h3>
      <div className="flex items-center gap-4 mb-5">
        <div className="text-3xl font-bold">{average || 0}/5</div>
        <div className="text-sm text-muted-foreground">({count} reviews)</div>
      </div>
      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map((stars) => {
          const val = dist[stars] || 0
          const width = Math.round((val / maxBar) * 100)
          return (
            <div key={stars} className="flex items-center gap-3">
              <span className="w-10 text-xs font-medium text-muted-foreground text-right">{stars} star</span>
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-2 bg-primary" style={{ width: `${width}%` }} />
              </div>
              <span className="w-10 text-xs text-right">{val}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RatingSummary
