"use client"
import { useParams } from "next/navigation"
import React from "react"

export default function Slug() {
  const params = useParams()
  const slug = params.slug // This is your slug value

  return <div>Slug: {slug}</div>
}
