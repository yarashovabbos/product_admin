// Barcode generation utility
export function generateBarcode(): string {
  const timestamp = Date.now().toString()
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `${timestamp}${random}`
}

export function formatBarcode(barcode: string): string {
  // Format barcode with dashes for readability
  return barcode.slice(0, 4) + "-" + barcode.slice(4, 8) + "-" + barcode.slice(8)
}
