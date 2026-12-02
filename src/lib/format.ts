/** A price that fits a narrow space: whole figures with commas, millions as "₦10M". */
export function formatPrice(price: number, currency = "₦") {
  if (price >= 1_000_000) {
    const millions = price / 1_000_000
    return `${currency}${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  return `${currency}${price.toLocaleString("en-US")}`
}
