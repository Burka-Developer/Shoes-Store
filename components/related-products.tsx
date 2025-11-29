"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Heart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/components/cart-provider"
import { useWishlist } from "@/components/wishlist-provider"
import { useToast } from "@/hooks/use-toast"
import { getProductImage } from "@/lib/product-images"

interface RelatedProductsProps {
  currentProductId: number
  categoryId?: number | null
  categoryName?: string
  brand?: string
  limit?: number
}

export function RelatedProducts({ currentProductId, categoryId, categoryName, brand, limit = 8 }: RelatedProductsProps) {
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist()
  const { toast } = useToast()

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/products", { cache: "no-store" })
        const data = await res.json()
        const products: any[] = data?.products || []

        // Filter out current product and find related products
        let related = products
          .filter((p: any) => Number(p.id) !== Number(currentProductId))
          .map((p: any) => {
            const images = Array.isArray(p.images)
              ? p.images
              : (() => {
                  try {
                    return JSON.parse(p.images || "[]")
                  } catch {
                    return []
                  }
                })()
            return {
              id: p.id,
              name: p.name,
              price: p.price,
              originalPrice: p.original_price ?? p.originalPrice ?? null,
              image: images[0] || getProductImage(p.id),
              badge: p.badge || undefined,
              inStock: p.in_stock === 1 || p.inStock === true,
              category: p.category_name || "",
              categoryId: p.category_id || null,
              brand: p.brand || "",
            }
          })

        // Prioritize by category, then brand, then random
        if (categoryId || categoryName) {
          related = related.sort((a, b) => {
            const aCategoryMatch = a.categoryId === categoryId || a.category?.toLowerCase() === categoryName?.toLowerCase()
            const bCategoryMatch = b.categoryId === categoryId || b.category?.toLowerCase() === categoryName?.toLowerCase()
            if (aCategoryMatch && !bCategoryMatch) return -1
            if (!aCategoryMatch && bCategoryMatch) return 1
            if (brand) {
              const aBrandMatch = a.brand?.toLowerCase() === brand.toLowerCase()
              const bBrandMatch = b.brand?.toLowerCase() === brand.toLowerCase()
              if (aBrandMatch && !bBrandMatch) return -1
              if (!aBrandMatch && bBrandMatch) return 1
            }
            return 0
          })
        }

        setRelatedProducts(related.slice(0, limit))
      } catch (e) {
        console.error("Error fetching related products:", e)
      } finally {
        setLoading(false)
      }
    })()
  }, [currentProductId, categoryId, categoryName, brand, limit])

  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    })
    toast({
      title: "Added to cart!",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const handleWishlistToggle = (product: any) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist.`,
        variant: "destructive",
      })
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      })
      toast({
        title: "Added to wishlist!",
        description: `${product.name} has been added to your wishlist.`,
      })
    }
  }

  if (loading) {
    return (
      <div className="py-8">
        <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(limit)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-0">
                <div className="aspect-square bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (relatedProducts.length === 0) {
    return null
  }

  return (
    <section className="py-8 mt-16 border-t">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">You May Also Like</h2>
        <p className="text-muted-foreground">Check out these related products</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {relatedProducts.map((product) => (
          <Card key={product.id} className="group hover:shadow-lg transition-all duration-300 border border-border hover:border-primary/30 rounded-lg overflow-hidden bg-white dark:bg-gray-900 h-full flex flex-col">
            <CardContent className="p-0 flex-shrink-0">
              <div className="relative overflow-hidden w-full aspect-square bg-muted">
                <Link href={`/products/${product.id}`}>
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  />
                </Link>
                {product.badge && (
                  <Badge className="absolute top-2 left-2" variant="secondary">
                    {product.badge}
                  </Badge>
                )}
                <Button
                  size="icon"
                  variant="secondary"
                  className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity ${
                    isInWishlist(product.id) ? "text-red-500" : ""
                  }`}
                  onClick={() => handleWishlistToggle(product)}
                >
                  <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                </Button>
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Badge variant="destructive">Out of Stock</Badge>
                  </div>
                )}
              </div>
              <div className="p-2 sm:p-2.5">
                <Link href={`/products/${product.id}`} className="focus-ring">
                  <h3 className="font-medium text-[11px] sm:text-xs md:text-sm mb-1.5 hover:text-primary transition-colors cursor-pointer line-clamp-2 hover-underline tracking-wide">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="font-display text-[12px] sm:text-sm md:text-base font-bold tracking-tight">
                      {product.price} SAR
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground line-through font-light">
                        {product.originalPrice} SAR
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-2 sm:p-2.5 pt-0 mt-auto">
              <Button
                className="w-full h-8 sm:h-9 text-[11px] sm:text-xs"
                disabled={!product.inStock}
                onClick={() => handleAddToCart(product)}
                size="sm"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}

