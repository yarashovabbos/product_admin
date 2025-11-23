"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Package, BarChart3, ShoppingCart, QrCode, LogOut, Menu, X } from "lucide-react"
import { useState } from "react"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/scanner", label: "Barcode Scanner", icon: QrCode },
  { href: "/dashboard/products", label: "Mahsulotlar", icon: Package },
  { href: "/dashboard/sales", label: "Sotuv Tarixi", icon: ShoppingCart },
  { href: "/dashboard/statistics", label: "Statistika", icon: BarChart3 },
]

export default function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("auth")
    router.push("/")
  }

  return (
    <>
      <div className="md:hidden fixed top-4 left-4 z-40">
        <Button variant="outline" size="icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      <nav
        className={`
        fixed md:sticky top-0 left-0 h-screen w-64 bg-card border-r border-border
        transform transition-transform md:translate-x-0 z-30
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="p-6 space-y-8">
          <div className="pt-4">
            <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
              <Package className="w-6 h-6" />
              Ombor
            </h1>
          </div>

          <div className="space-y-2">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                  ${pathname === href ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-border">
            <Button onClick={handleLogout} variant="destructive" className="w-full justify-start gap-2">
              <LogOut className="w-4 h-4" />
              Chiqish
            </Button>
          </div>
        </div>
      </nav>

      {isOpen && <div className="fixed inset-0 bg-black/50 md:hidden z-20" onClick={() => setIsOpen(false)} />}
    </>
  )
}
