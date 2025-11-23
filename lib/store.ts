import type { Product, SalesRecord } from "./types" // Assuming Product and SalesRecord are defined in a separate file

// Constants for localStorage keys
const STORAGE_KEYS = {
  PRODUCTS: "warehouse_products",
  SALES: "warehouse_sales",
  PRODUCT_ID: "warehouse_product_id",
  SALES_ID: "warehouse_sales_id",
}

const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === "undefined") return defaultValue
  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

const saveToStorage = <T,>(key: string, value: T): void => {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    console.warn(`Failed to save to localStorage: ${key}`)
  }
}

// In-memory database with localStorage sync
let products: Product[] = []
let sales: SalesRecord[] = []
let productIdCounter = 0
let salesIdCounter = 1

const initializeStore = () => {
  if (typeof window !== "undefined") {
    products = loadFromStorage(STORAGE_KEYS.PRODUCTS, [])
    sales = loadFromStorage(STORAGE_KEYS.SALES, [])
    productIdCounter = loadFromStorage(STORAGE_KEYS.PRODUCT_ID, 0)
    salesIdCounter = loadFromStorage(STORAGE_KEYS.SALES_ID, 1)
  }
}

export const store = {
  init: initializeStore,

  // Products
  getProducts: () => [...products],

  getProductById: (id: number) => products.find((p) => p.id === id),

  getProductByBarcode: (barcode: string) => products.find((p) => p.barcode === barcode),

  addProduct: (product: Omit<Product, "id" | "createdAt">) => {
    const existingProduct = products.find(
      (p) =>
        p.name.toLowerCase() === product.name.toLowerCase() &&
        p.category.toLowerCase() === product.category.toLowerCase(),
    )

    if (existingProduct) {
      existingProduct.quantity += product.quantity
      saveToStorage(STORAGE_KEYS.PRODUCTS, products)
      return existingProduct
    }

    const newProduct: Product = {
      ...product,
      id: ++productIdCounter,
      createdAt: new Date().toISOString(),
    }
    products.push(newProduct)
    saveToStorage(STORAGE_KEYS.PRODUCTS, products)
    saveToStorage(STORAGE_KEYS.PRODUCT_ID, productIdCounter)
    return newProduct
  },

  updateProduct: (id: number, updates: Partial<Product>) => {
    const idx = products.findIndex((p) => p.id === id)
    if (idx === -1) return null
    products[idx] = { ...products[idx], ...updates }
    saveToStorage(STORAGE_KEYS.PRODUCTS, products)
    return products[idx]
  },

  deleteProduct: (id: number) => {
    const idx = products.findIndex((p) => p.id === id)
    if (idx === -1) return false
    products.splice(idx, 1)
    saveToStorage(STORAGE_KEYS.PRODUCTS, products)
    return true
  },

  reduceQuantity: (id: number, quantity: number) => {
    const product = products.find((p) => p.id === id)
    if (!product) return null
    const newQty = Math.max(0, product.quantity - quantity)
    return store.updateProduct(id, { quantity: newQty })
  },

  // Sales
  getSales: () => [...sales],

  addSale: (sale: Omit<SalesRecord, "id" | "timestamp" | "date">) => {
    const now = new Date()
    const newSale: SalesRecord = {
      ...sale,
      id: ++salesIdCounter,
      timestamp: now.toISOString(),
      date: now.toLocaleDateString("uz-UZ"),
    }
    sales.push(newSale)
    saveToStorage(STORAGE_KEYS.SALES, sales)
    saveToStorage(STORAGE_KEYS.SALES_ID, salesIdCounter)
    return newSale
  },

  getSalesByDate: (date: string) => sales.filter((s) => s.date === date),

  getDailySummary: () => {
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
  },

  // Auth
  login: (email: string, password: string) => {
    if (email === "admin@warehouse.com" && password === "admin123") {
      return { email, role: "admin" }
    }
    return null
  },
}
