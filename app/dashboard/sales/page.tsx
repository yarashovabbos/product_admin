"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/contexts/app-context"

export default function SalesPage() {
  const { sales } = useAppStore()

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0)
    const totalItems = sales.reduce((sum, sale) => sum + sale.quantity, 0)
    return { totalRevenue, totalItems }
  }, [sales])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sotuv Tarixi</h1>
        <p className="text-muted-foreground mt-1">Barcha sotuv ma'lumotlari va cheklar</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Jami Sotuvlar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sales.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Jami Mahsulot</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalItems}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Jami Daromad</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.totalRevenue.toLocaleString()} so'm</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sotuvlar Jadval</CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Sotuv mavjud emas</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted border-b border-border">
                  <tr>
                    <th className="text-left p-3">Mahsulot</th>
                    <th className="text-left p-3">Miqdori</th>
                    <th className="text-left p-3">Narxi</th>
                    <th className="text-left p-3">Jami</th>
                    <th className="text-left p-3">Vaqti</th>
                    <th className="text-left p-3">Sana</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id} className="border-b border-border hover:bg-muted/50">
                      <td className="p-3 font-medium">{sale.productName}</td>
                      <td className="p-3">{sale.quantity}</td>
                      <td className="p-3">{sale.price.toLocaleString()} so'm</td>
                      <td className="p-3 font-bold text-accent">{sale.totalPrice.toLocaleString()} so'm</td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {new Date(sale.timestamp).toLocaleTimeString("uz-UZ")}
                      </td>
                      <td className="p-3 text-xs">{sale.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
