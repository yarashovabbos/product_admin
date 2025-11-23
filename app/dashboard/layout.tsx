"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Navigation from "@/components/navigation"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    const auth = localStorage.getItem("auth")
    if (!auth) {
      router.push("/")
    }
  }, [router])

  return (
    <div className="flex min-h-screen">
      <Navigation />
      <main className="flex-1 bg-background">{children}</main>
    </div>
  )
}
