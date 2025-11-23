import { readFile, writeFile } from "fs/promises"
import { join } from "path"

const DB_FILE = join(process.cwd(), "db.json")

async function readDB() {
  try {
    const data = await readFile(DB_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return { products: [], sales: [] }
  }
}

async function writeDB(data: any) {
  await writeFile(DB_FILE, JSON.stringify(data, null, 2))
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const db = await readDB()
    const product = db.products.find((p: any) => p.id === Number.parseInt(params.id))

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 })
    }

    return Response.json(product)
  } catch (error) {
    console.error("[v0] Error fetching product:", error)
    return Response.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const updates = await request.json()
    const db = await readDB()

    const productIndex = db.products.findIndex((p: any) => p.id === Number.parseInt(params.id))
    if (productIndex === -1) {
      return Response.json({ error: "Product not found" }, { status: 404 })
    }

    db.products[productIndex] = { ...db.products[productIndex], ...updates }
    await writeDB(db)

    console.log("[v0] Product updated:", Number.parseInt(params.id))
    return Response.json(db.products[productIndex])
  } catch (error) {
    console.error("[v0] Error updating product:", error)
    return Response.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const db = await readDB()

    const productIndex = db.products.findIndex((p: any) => p.id === Number.parseInt(params.id))
    if (productIndex === -1) {
      return Response.json({ error: "Product not found" }, { status: 404 })
    }

    db.products.splice(productIndex, 1)
    await writeDB(db)

    console.log("[v0] Product deleted:", Number.parseInt(params.id))
    return Response.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting product:", error)
    return Response.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
