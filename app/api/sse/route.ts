import { events } from "@/lib/events"
import { NextRequest } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic" // 🚀 disables static rendering
export const fetchCache = "force-no-store" // 🚀 prevents cache issues

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      // Initial event
      send({ message: "Connected to SSE" })

      // Subscribe
      const listener = (payload: any) => send(payload)
      events.on("update", listener)

      // Cleanup
      req.signal.addEventListener("abort", () => {
        events.removeListener("update", listener)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Transfer-Encoding": "chunked",
    },
  })
}
