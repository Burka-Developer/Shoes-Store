// Product image utility functions
const productImages = [
  // Footwear-only approved images
  "/products/shoe1.jpg",
  "/products/shoe2.jpg",
  "/products/shoe3.jpg",
  "/products/shoe4.jpg",
  "/products/shoe5.jpg",
  "/products/shoe6.jpg",
]

export function getProductImage(productId: number, fallback?: string): string {
  // Use product ID to cycle through available images
  const imageIndex = (productId - 1) % productImages.length
  return productImages[imageIndex] || fallback || "/placeholder.svg"
}

export function getRandomProductImage(): string {
  const randomIndex = Math.floor(Math.random() * productImages.length)
  return productImages[randomIndex]
}

export function getAllProductImages(): string[] {
  return [...productImages]
}



