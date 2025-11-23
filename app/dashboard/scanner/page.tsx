"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/contexts/app-context"
import { ShoppingCart, AlertCircle, CheckCircle, Zap } from "lucide-react"

export default function BarcodeScannerPage() {
  const { getProductByBarcode, reduceQuantity, addSale } = useAppStore()
  const [manualBarcode, setManualBarcode] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [cart, setCart] = useState<any[]>([])
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleBarcodeInput = (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualBarcode.trim()) return

    setLoading(true)
    try {
      const product = getProductByBarcode(manualBarcode)

      if (!product) {
        setMessage({ type: "error", text: "Mahsulot topilmadi" })
        setManualBarcode("")
        setLoading(false)
        return
      }

      if (product.quantity < quantity) {
        setMessage({ type: "error", text: "Omborda etarli mahsulot yo'q" })
        setLoading(false)
        return
      }

      const existingItem = cart.find((item) => item.id === product.id)
      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        cart.push({ ...product, quantity })
      }

      setCart([...cart])
      setMessage({ type: "success", text: `${product.name} savatga qo'shildi` })
      setManualBarcode("")
      setQuantity(1)
    } catch (error) {
      setMessage({ type: "error", text: "Xato yuz berdi" })
    } finally {
      setLoading(false)
    }
  }

  const handleCheckout = () => {
    if (cart.length === 0) {
      setMessage({ type: "error", text: "Savat bo'sh" })
      return
    }

    setLoading(true)
    try {
      for (const item of cart) {
        reduceQuantity(item.id, item.quantity)
        addSale({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
          totalPrice: item.price * item.quantity,
        })
      }

      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
      setMessage({ type: "success", text: `Sotish muvaffaqiyatli! Jami: ${total.toLocaleString()} so'm` })
      setCart([])
      setManualBarcode("")
    } catch (error) {
      setMessage({ type: "error", text: "Sotish xatosi" })
    } finally {
      setLoading(false)
    }
  }

  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.id !== productId))
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Barcode Scanner</h1>
        <p className="text-muted-foreground mt-1">Mahsulotlarni skanerlang va sotuvni qiling</p>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-500" />
                Barcode Kiritish
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleBarcodeInput} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Barcode</label>
                  <Input
                    type="text"
                    placeholder="Barcode ni skanerlang yoki kiritingiz..."
                    value={manualBarcode}
                    onChange={(e) => setManualBarcode(e.target.value)}
                    autoFocus
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Miqdori</label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                    disabled={loading}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  Savatga Qo'sh
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-500" />
                Savat ({cart.length} mahsulot)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Savat bo'sh</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} x {item.price.toLocaleString()} ={" "}
                          {(item.quantity * item.price).toLocaleString()} so'm
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.id)}>
                        O'chirish
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit sticky top-6">
          <CardHeader>
            <CardTitle>Sotish Xulosasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 border-b border-border pb-4">
              <div className="flex justify-between text-sm">
                <span>Mahsulot soni:</span>
                <span className="font-medium">{cart.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Jami miqdor:</span>
                <span className="font-medium">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Jami:</span>
              <span className="text-accent">{cartTotal.toLocaleString()} so'm</span>
            </div>
            <Button onClick={handleCheckout} className="w-full" size="lg" disabled={cart.length === 0 || loading}>
              Sotushni Tasdiqlash
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
