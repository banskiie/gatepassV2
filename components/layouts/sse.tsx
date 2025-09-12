"use client"
import { useSession } from "next-auth/react"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useRef,
} from "react"
import { toast } from "sonner"

type SSEEvent = {
  type: string
  payload: any
}

type SSEContextType = {
  eventData?: SSEEvent
  clearEventData: () => void
}

const SSEContext = createContext<SSEContextType>({
  eventData: undefined,
  clearEventData: () => {},
})

export function SSEProvider({ children }: { children: ReactNode }) {
  const tone = useRef<HTMLAudioElement | null>(null)
  const [eventData, setEventData] = useState<SSEEvent>()
  const { data: session }: any = useSession()
  const user = session?.user

  useEffect(() => {
    let source: EventSource | null = null
    let reconnectTimeout: NodeJS.Timeout

    const connect = () => {
      source = new EventSource("/api/sse")

      source.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)

          if (
            data?.payload?.roles.includes(user?.role) ||
            data?.payload?.receivers.includes(user?._id)
          ) {
            toast.info(data?.payload?.message)
            if (tone.current) {
              tone.current
                .play()
                .catch((err) => console.error("Audio error:", err))
            }
          }

          setEventData(data)
        } catch (err) {
          console.error("Failed to parse SSE message", err)
        }
      }

      source.onerror = (err) => {
        console.error("SSE error:", err)
        source?.close()
        reconnectTimeout = setTimeout(connect, 5000)
      }
    }

    connect() // initial connection

    return () => {
      source?.close()
      clearTimeout(reconnectTimeout)
    }
  }, [user])

  return (
    <SSEContext.Provider
      value={{ eventData, clearEventData: () => setEventData(undefined) }}
    >
      <audio ref={tone} src={"/audio/tone.wav"} />
      {children}
    </SSEContext.Provider>
  )
}

export function useSSE() {
  return useContext(SSEContext)
}
