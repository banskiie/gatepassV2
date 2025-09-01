"use client"
import { Button } from "@/components/ui/button"
import { signOut, useSession } from "next-auth/react"
import React from "react"

export default function Page() {
  const session: any = useSession({
    required: true,
  })

  return (
    <div>
      Dashboard
    </div>
  )
}
