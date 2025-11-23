"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { store, type Product, type SalesRecord } from "@/lib/store"

export type { Product, SalesRecord }

interface AppContextType {
  products: Product[]
  sales: SalesRecord[]

  addProduct: (product: Omit<Product, "id" | "createdAt">) => Product
  updateProduct: (id: number, updates: Partial<Product>) => Product | null
  deleteProduct: (id: number) => boolean
  getProductByBarcode: (barcode: string) => Product | undefined
  reduceQuantity: (id: number, quantity: number) => Product | null

  addSale: (sale: Omit<SalesRecord, "id" | "timestamp" | "date">) => SalesRecord
  getSalesByDate: (date: string) => SalesRecord[]
  getDailySummary: () => { date: string; total: number; count: number }[]
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<SalesRecord[]>([])
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    store.init()
    setProducts([...store.getProducts()])
    setSales([...store.getSales()])
    setIsInitialized(true)
  }, [])

  const addProduct = useCallback((product: Omit<Product, "id" | "createdAt">) => {
    const newProduct = store.addProduct(product)
    setProducts([...store.getProducts()])
    return newProduct
  }, [])

  const updateProduct = useCallback((id: number, updates: Partial<Product>) => {
    const updated = store.updateProduct(id, updates)
    if (updated) setProducts([...store.getProducts()])
    return updated
  }, [])

  const deleteProduct = useCallback((id: number) => {
    const deleted = store.deleteProduct(id)
    if (deleted) setProducts([...store.getProducts()])
    return deleted
  }, [])

  const getProductByBarcode = useCallback((barcode: string) => {
    return store.getProductByBarcode(barcode)
  }, [])

  const reduceQuantity = useCallback((id: number, quantity: number) => {
    const updated = store.reduceQuantity(id, quantity)
    if (updated) setProducts([...store.getProducts()])
    return updated
  }, [])

  const addSale = useCallback((sale: Omit<SalesRecord, "id" | "timestamp" | "date">) => {
    const newSale = store.addSale(sale)
    setSales([...store.getSales()])
    return newSale
  }, [])

  const getSalesByDate = useCallback((date: string) => {
    return store.getSalesByDate(date)
  }, [])

  const getDailySummary = useCallback(() => {
    return store.getDailySummary()
  }, [])

  if (!isInitialized) {
    return null
  }

  return (
    <AppContext.Provider
      value={{
        products,
        sales,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductByBarcode,
        reduceQuantity,
        addSale,
        getSalesByDate,
        getDailySummary,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppStore() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppStore must be used within AppProvider")
  }
  return context
}
