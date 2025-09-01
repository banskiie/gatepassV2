import { AppSidebar } from "@/components/app-sidebar"
import Header from "@/components/header"
import { SidebarProvider } from "@/components/ui/sidebar"
import React from "react"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main className="w-full h-screen flex">
      <SidebarProvider>
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1">{children}</div>
        </div>
      </SidebarProvider>
    </main>
  )
}
