const API_URL = ""

export interface Product {
  id: number
  name: string
  category: string
  price: number
  quantity: number
  barcode: string
  image: string
  createdAt: string
}

export interface SalesRecord {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  totalPrice: number
  timestamp: string
  date: string
}

export interface User {
  id: number
  email: string
  password: string
  role: "admin" | "user"
}

// Products API
export const productAPI = {
  async getAll(): Promise<Product[]> {
    try {
      const response = await fetch(`/api/products`)
      if (!response.ok) throw new Error("Failed to fetch products")
      return response.json()
    } catch (error) {
      console.error("Error fetching products:", error)
      return []
    }
  },

  async getById(id: number): Promise<Product | null> {
    try {
      const response = await fetch(`/api/products/${id}`)
      if (!response.ok) throw new Error("Product not found")
      return response.json()
    } catch (error) {
      console.error("Error fetching product:", error)
      return null
    }
  },

  async create(product: Omit<Product, "id" | "createdAt">): Promise<Product | null> {
    try {
      const response = await fetch(`/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          createdAt: new Date().toISOString(),
        }),
      })
      if (!response.ok) throw new Error("Failed to create product")
      return response.json()
    } catch (error) {
      console.error("Error creating product:", error)
      return null
    }
  },

  async update(id: number, product: Partial<Product>): Promise<Product | null> {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      })
      if (!response.ok) throw new Error("Failed to update product")
      return response.json()
    } catch (error) {
      console.error("Error updating product:", error)
      return null
    }
  },

  async delete(id: number): Promise<boolean> {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      })
      return response.ok
    } catch (error) {
      console.error("Error deleting product:", error)
      return false
    }
  },

  async reduceQuantity(id: number, quantity: number): Promise<Product | null> {
    try {
      const product = await this.getById(id)
      if (!product) throw new Error("Product not found")

      const newQuantity = Math.max(0, product.quantity - quantity)
      return this.update(id, { quantity: newQuantity })
    } catch (error) {
      console.error("Error reducing quantity:", error)
      return null
    }
  },
}

// Sales API
export const salesAPI = {
  async getAll(): Promise<SalesRecord[]> {
    try {
      const response = await fetch(`/api/sales`)
      if (!response.ok) throw new Error("Failed to fetch sales")
      return response.json()
    } catch (error) {
      console.error("Error fetching sales:", error)
      return []
    }
  },

  async create(sale: Omit<SalesRecord, "id" | "timestamp">): Promise<SalesRecord | null> {
    try {
      const now = new Date()
      const response = await fetch(`/api/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...sale,
          timestamp: now.toISOString(),
          date: now.toLocaleDateString("uz-UZ"),
        }),
      })
      if (!response.ok) throw new Error("Failed to create sale")
      return response.json()
    } catch (error) {
      console.error("Error creating sale:", error)
      return null
    }
  },

  async getByDate(date: string): Promise<SalesRecord[]> {
    try {
      const all = await this.getAll()
      return all.filter((sale) => sale.date === date)
    } catch (error) {
      console.error("Error fetching sales by date:", error)
      return []
    }
  },

  async getDailySummary(): Promise<{ date: string; total: number; count: number }[]> {
    try {
      const sales = await this.getAll()
      const summary: { [key: string]: { total: number; count: number } } = {}

      sales.forEach((sale) => {
        if (!summary[sale.date]) {
          summary[sale.date] = { total: 0, count: 0 }
        }
        summary[sale.date].total += sale.totalPrice
        summary[sale.date].count += sale.quantity
      })

      return Object.entries(summary).map(([date, data]) => ({
        date,
        total: data.total,
        count: data.count,
      }))
    } catch (error) {
      console.error("Error getting daily summary:", error)
      return []
    }
  },
}

// Auth functions
export const authAPI = {
  login(email: string, password: string): boolean {
    if (email === "admin@warehouse.com" && password === "admin123") {
      localStorage.setItem("auth", JSON.stringify({ email, role: "admin" }))
      return true
    }
    return false
  },

  logout(): void {
    localStorage.removeItem("auth")
  },

  getSession(): { email: string; role: string } | null {
    const auth = localStorage.getItem("auth")
    return auth ? JSON.parse(auth) : null
  },

  isAuthenticated(): boolean {
    return !!this.getSession()
  },
}
