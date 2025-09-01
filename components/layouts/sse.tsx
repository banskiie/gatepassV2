"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react"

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
  const [eventData, setEventData] = useState<SSEEvent>()

  useEffect(() => {
    const source = new EventSource("/api/sse")

    source.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        setEventData(data)
      } catch (err) {
        console.error("Failed to parse SSE message", err)
      }
    }

    source.onerror = (err) => {
      console.error("SSE error:", err)
      source.close()
    }

    return () => source.close()
  }, [])

  return (
    <SSEContext.Provider
      value={{ eventData, clearEventData: () => setEventData(undefined) }}
    >
      {children}
    </SSEContext.Provider>
  )
}

export function useSSE() {
  return useContext(SSEContext)
}
