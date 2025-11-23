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

export async function GET() {
  try {
    const db = await readDB()
    return Response.json(db.sales || [])
  } catch (error) {
    console.error("[v0] Error reading sales:", error)
    return Response.json([], { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const sale = await request.json()
    const db = await readDB()

    const productIndex = db.products.findIndex((p: any) => p.id === sale.productId)
    if (productIndex !== -1) {
      db.products[productIndex].quantity = Math.max(0, db.products[productIndex].quantity - sale.quantity)
      console.log("[v0] Product quantity reduced:", sale.productId, "to", db.products[productIndex].quantity)
    }

    const newSale = {
      ...sale,
      id: Math.max(...(db.sales || []).map((s: any) => s.id), 0) + 1,
      timestamp: new Date().toISOString(),
    }

    db.sales = db.sales || []
    db.sales.push(newSale)
    await writeDB(db)

    console.log("[v0] Sale created:", newSale.id)
    return Response.json(newSale, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating sale:", error)
    return Response.json({ error: "Failed to create sale" }, { status: 500 })
  }
}
