import { NextResponse } from "next/server"
import { events } from "@/lib/events"
import { requireAdmin } from "@/lib/auth"

export const runtime = "nodejs"

// Server-Sent Events endpoint for admin real-time updates
export async function GET(req: Request) {
  const admin = await requireAdmin()
  if (!admin) return new NextResponse("Unauthorized", { status: 401 })

  const stream = new ReadableStream({
    start(controller) {
      const encode = (data: any) => {
        controller.enqueue(`data: ${JSON.stringify(data)}\n\n`)
      }

      // Initial event
      encode({ type: "connected", ts: Date.now() })

      const listener = (evt: any) => encode(evt)
      events.on("order.created", listener)
      events.on("product.updated", listener)
      events.on("product.deleted", listener)
      events.on("product.image.uploaded", listener)
      events.on("category.image.uploaded", listener)
      events.on("inventory.low", listener)
      events.on("customer.created", listener)
      events.on("customer.updated", listener)
      events.on("customer.deleted", listener)

      // Heartbeat to keep connection alive
      const heartbeatMs = Number(process.env.SSE_HEARTBEAT_MS || 25000)
      const heartbeat = setInterval(() => {
        encode({ type: "heartbeat", ts: Date.now() })
      }, heartbeatMs)

      controller.enqueue(`retry: 5000\n\n`) // Auto-reconnect after 5s if dropped

      // Close handling
      // @ts-ignore - not all runtimes expose signal
      const signal: AbortSignal | undefined = (req as any).signal
      if (signal) {
        signal.addEventListener("abort", () => {
          clearInterval(heartbeat)
          events.off("order.created", listener)
          events.off("product.updated", listener)
          events.off("product.deleted", listener)
          events.off("product.image.uploaded", listener)
          events.off("category.image.uploaded", listener)
          events.off("inventory.low", listener)
          events.off("customer.created", listener)
          events.off("customer.updated", listener)
          events.off("customer.deleted", listener)
          controller.close()
        })
      }
    },
    cancel() {},
  })

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // Disable buffering on nginx
    },
  })
}
