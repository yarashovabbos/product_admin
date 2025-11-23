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
    return Response.json(db.products || [])
  } catch (error) {
    console.error("[v0] Error reading products:", error)
    return Response.json([], { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const product = await request.json()
    const db = await readDB()

    const newProduct = {
      ...product,
      id: Math.max(...db.products.map((p: any) => p.id), 0) + 1,
      createdAt: new Date().toISOString(),
    }

    db.products.push(newProduct)
    await writeDB(db)

    console.log("[v0] Product created:", newProduct.id)
    return Response.json(newProduct, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating product:", error)
    return Response.json({ error: "Failed to create product" }, { status: 500 })
  }
}
