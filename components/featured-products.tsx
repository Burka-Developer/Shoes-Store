"use client"

import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Heart, ShoppingCart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/components/cart-provider"
import { useWishlist } from "@/components/wishlist-provider"
import { useReviews } from "@/components/reviews-provider"
import { useToast } from "@/hooks/use-toast"
import { getProductImage } from "@/lib/product-images"
import { useLanguage } from "@/components/language-provider"

const featuredProducts = [
  { id: 1, name: "Premium Leather Loafers", price: 299.99, originalPrice: 349.99, image: getProductImage(1), badge: "Best Seller", inStock: true },
  { id: 2, name: "Bridal Crystal Heels", price: 1299.99, originalPrice: 1499.99, image: getProductImage(2), badge: "New", inStock: true },
  { id: 3, name: "Everyday Slip-On Slides", price: 89.99, originalPrice: 109.99, image: getProductImage(3), badge: "Sale", inStock: true },
  { id: 4, name: "Performance Jogger Sneakers", price: 129.0, originalPrice: 149.0, image: getProductImage(4), badge: "Popular", inStock: true },
]

export function FeaturedProducts() {
  const { t } = useLanguage()
  const { addItem } = useCart()
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist()
  const { getProductRating } = useReviews()
  const { toast } = useToast()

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

  return (
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="font-display text-lg sm:text-xl md:text-3xl lg:text-4xl font-bold mb-2.5 md:mb-4 tracking-tight">{t("featuredTitle")}</h2>
          <p className="text-[11px] sm:text-xs md:text-base text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
            {t("featuredDesc")}
          </p>
        </div>
  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 lg:gap-6">
          {featuredProducts.map((product) => {
            const { average: rating, count: reviewCount } = getProductRating(product.id)

            return (
              <Card key={product.id} className="group hover:shadow-lg transition-all duration-300 border border-border hover:border-primary/30 rounded-lg overflow-hidden bg-white dark:bg-gray-900 h-full">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden w-full aspect-square sm:aspect-[3/4] bg-muted">
                    <Link href={`/products/${product.id}`}>
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                        priority={true}
                      />
                    </Link>
                    <Badge className="absolute top-2 left-2" variant="secondary">
                      {product.badge}
                    </Badge>
                    <Button
                      size="icon"
                      variant="secondary"
                      className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 sm:h-10 sm:w-10 min-h-[32px] min-w-[32px] sm:min-h-[36px] sm:min-w-[36px] touch-manipulation ${
                        isInWishlist(product.id) ? "text-red-500" : ""
                      }`}
                      onClick={() => handleWishlistToggle(product)}
                    >
                      <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                    </Button>
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="text-center">
                          <Badge variant="destructive" className="mb-1">
                            {t("outOfStock")}
                          </Badge>
                          <p className="text-white text-[11px] sm:text-xs">{t("addToWishlist")}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 sm:p-4">
                    <Link href={`/products/${product.id}`} className="focus-ring">
                      <h3 className="font-medium text-[12px] sm:text-sm md:text-base mb-1.5 sm:mb-2 hover:text-primary transition-colors cursor-pointer line-clamp-2 hover-underline tracking-wide leading-tight">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                              i < Math.floor(rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] sm:text-sm text-muted-foreground ml-1">
                        {reviewCount > 0 ? `(${reviewCount})` : "(0)"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2 sm:mb-3">
                      <div className="flex items-center space-x-2 flex-wrap gap-1">
                        <span className="font-display text-[12px] sm:text-base md:text-lg font-bold tracking-tight">{product.price} SAR</span>
                        {product.originalPrice > product.price && (
                          <span className="text-[11px] sm:text-sm md:text-base text-muted-foreground line-through font-light">{product.originalPrice} SAR</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-2.5 sm:p-4 pt-0">
                  <Button className="w-full h-9 sm:h-11 text-[11px] sm:text-sm font-medium min-h-[36px] sm:min-h-[44px] touch-manipulation" disabled={!product.inStock} onClick={() => handleAddToCart(product)} size="sm">
                    <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                    {product.inStock ? t("addToCart") : t("outOfStock")}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
        <div className="text-center mt-8 md:mt-12">
          <Button variant="outline" size="lg" asChild className="rounded-full px-6 py-4 md:px-8 md:py-6 h-auto font-medium tracking-wide">
            <Link href="/products">Explore More</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
