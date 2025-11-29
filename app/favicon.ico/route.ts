import { NextResponse } from "next/server"

// Serve 204 for /favicon.ico to avoid 404 noise when no .ico is provided
export async function GET() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Cache-Control": "public, max-age=86400",
    },
  })
}
