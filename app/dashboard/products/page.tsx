"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/contexts/app-context"
import { generateBarcode } from "@/lib/generate-barcode"
import { Trash2, Plus, AlertCircle, CheckCircle, Search } from "lucide-react"

export default function ProductsPage() {
  const { products, addProduct, deleteProduct } = useAppStore()
  const [isAdding, setIsAdding] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "100",
    image: "",
  })

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.includes(searchQuery),
  )

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.category || !formData.price) {
      setMessage({ type: "error", text: "Barcha maydonlarni to'ldiring" })
      return
    }

    const newProduct = {
      name: formData.name,
      category: formData.category,
      price: Number.parseFloat(formData.price),
      quantity: Number.parseInt(formData.quantity),
      barcode: generateBarcode(),
      image: formData.image || "/diverse-products-still-life.png",
    }

    addProduct(newProduct)
    setFormData({ name: "", category: "", price: "", quantity: "100", image: "" })
    setIsAdding(false)
    setMessage({ type: "success", text: "Mahsulot qo'shildi yoki ombor soni oshirildi" })
  }

  const handleDeleteProduct = (id: number) => {
    if (!confirm("Mahsulotni o'chirishni tasdiqlaysizmi?")) return
    deleteProduct(id)
    setMessage({ type: "success", text: "Mahsulot o'chirildi" })
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mahsulotlar Boshqaruvi</h1>
          <p className="text-muted-foreground mt-1">Omboringizning barcha mahsulotlarini boshqaring</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="gap-2">
          <Plus className="w-4 h-4" />
          Yangi Mahsulot
        </Button>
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

      {isAdding && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle>Yangi Mahsulot Qo'sh</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Mahsulot Nomi</label>
                  <Input
                    placeholder="Mahsulot nomi"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Kategoriya</label>
                  <Input
                    placeholder="Kategoriya"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Narxi (so'm)</label>
                  <Input
                    type="number"
                    placeholder="Narxi"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Ombor Soni</label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Saqlash</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false)
                    setFormData({ name: "", category: "", price: "", quantity: "100", image: "" })
                  }}
                >
                  Bekor Qilish
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Mahsulot nomi, kategoriya yoki barcode bilan qidiring..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted border-b border-border">
            <tr>
              <th className="text-left p-3">Nomi</th>
              <th className="text-left p-3">Kategoriya</th>
              <th className="text-left p-3">Narxi</th>
              <th className="text-left p-3">Ombor</th>
              <th className="text-left p-3">Barcode</th>
              <th className="text-left p-3">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-3 text-center text-muted-foreground">
                  {products.length === 0 ? "Mahsulot yo'q" : "Qidiruv bo'yicha mahsulot topilmadi"}
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-border hover:bg-muted/50">
                  <td className="p-3 font-medium">{product.name}</td>
                  <td className="p-3">{product.category}</td>
                  <td className="p-3">{product.price.toLocaleString()} so'm</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        product.quantity > 50
                          ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                          : product.quantity > 10
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300"
                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                      }`}
                    >
                      {product.quantity}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs">{product.barcode.slice(0, 8)}</td>
                  <td className="p-3">
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
