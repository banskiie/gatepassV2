import { events } from "@/lib/events"
import { NextRequest } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic" // 🚀 disables static rendering
export const fetchCache = "force-no-store" // 🚀 prevents cache issues

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      // 1️⃣ Set the automatic reconnect interval (in milliseconds)
      controller.enqueue(encoder.encode("retry: 3000\n\n")) // 3 seconds

      // 2️⃣ Optional: send initial connection event
      const send = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }
      send({ message: "Connected to SSE" })

      // 3️⃣ Subscribe to your events
      const listener = (payload: any) => send(payload)
      events.on("update", listener)

      // 4️⃣ Heartbeat to prevent idle disconnect
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": heartbeat\n\n"))
      }, 20000)

      // 5️⃣ Cleanup when client disconnects
      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat)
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
