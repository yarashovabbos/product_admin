"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/contexts/app-context"
import { Package, ShoppingCart, TrendingUp, DollarSign } from "lucide-react"

export default function Dashboard() {
  const { products, sales } = useAppStore()

  const stats = useMemo(() => {
    const totalInventory = products.reduce((sum, p) => sum + p.quantity, 0)
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0)

    return {
      totalProducts: products.length,
      totalInventory,
      totalSales: sales.length,
      totalRevenue,
    }
  }, [products, sales])

  const statCards = [
    {
      title: "Jami Mahsulotlar",
      value: stats.totalProducts,
      icon: Package,
      color: "text-blue-500",
    },
    {
      title: "Ombor Soni",
      value: stats.totalInventory,
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      title: "Jami Sotuvlar",
      value: stats.totalSales,
      icon: ShoppingCart,
      color: "text-orange-500",
    },
    {
      title: "Jami Daromad",
      value: `${stats.totalRevenue.toLocaleString()} so'm`,
      icon: DollarSign,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Omboringizning umumiy ko'rinishi</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                  <Icon className={`w-4 h-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
        <CardContent className="pt-6">
          <h2 className="text-lg font-semibold text-foreground mb-2">Omboringizga Xush Kelibsiz!</h2>
          <p className="text-muted-foreground">
            Chap menyu orqali mahsulotlarni boshqaring, barcode skaner qiling, sotuv tarixi va statistikani ko'ring.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
