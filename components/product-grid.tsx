"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, ShoppingCart, Grid, List, Eye } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { useCart } from "@/components/cart-provider"
import { useWishlist } from "@/components/wishlist-provider"
import { useReviews } from "@/components/reviews-provider"
import { useToast } from "@/hooks/use-toast"
import { getProductImage } from "@/lib/product-images"
import { ProductGridSkeleton } from "@/components/loading-skeleton"
import { useLanguage } from "@/components/language-provider"

// Fallback demo products (footwear-focused) when API is empty
const allProducts = [
  { id: 1, name: "Classic Leather Loafers", price: 129.99, image: getProductImage(1), badge: "Best Seller", inStock: true, category: "loafers", brand: "Shoe Club" },
  { id: 2, name: "Premium Running Sneakers", price: 159.99, image: getProductImage(2), badge: "New", inStock: true, category: "sneakers-joggers", brand: "Shoe Club" },
  { id: 3, name: "Elegant Bridal Heels", price: 199.99, image: getProductImage(3), badge: "Sale", inStock: true, category: "bridal-heels", brand: "Shoe Club" },
  { id: 4, name: "Comfort Slides & Slippers", price: 49.99, image: getProductImage(4), badge: "Popular", inStock: true, category: "slides-slippers", brand: "Shoe Club" },
  { id: 5, name: "Ankle Boots – Suede", price: 179.99, image: getProductImage(5), badge: "Featured", inStock: true, category: "ankle-boots", brand: "Shoe Club" },
  { id: 6, name: "Imported Stiletto Heels", price: 229.99, image: getProductImage(6), badge: "Limited", inStock: true, category: "imported-heels", brand: "Shoe Club" },
  { id: 7, name: "Court Shoes – Patent", price: 149.99, image: getProductImage(7), badge: "New", inStock: true, category: "court-shoes", brand: "Shoe Club" },
  { id: 8, name: "Ladies Bag – Leather", price: 89.99, image: getProductImage(8), badge: "Limited", inStock: true, category: "ladies-bags", brand: "Shoe Club" },
]

interface ProductGridProps {
  filters?: {
    categories: string[]
    brands: string[]
    priceRange: number[]
    rating: number[]
  }
  searchQuery?: string
}

export function ProductGrid({ filters, searchQuery, sortBy: sortByProp, onSortChange }: ProductGridProps & { sortBy?: string; onSortChange?: (v: string) => void }) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [internalSortBy, setInternalSortBy] = useState("featured")
  const [filteredProducts, setFilteredProducts] = useState(allProducts)
  const [loadedProducts, setLoadedProducts] = useState<typeof allProducts | null>(null)
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [visibleCount, setVisibleCount] = useState(8)
  const { t } = useLanguage()

  const { addItem } = useCart()
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist()
  const { getProductRating } = useReviews()
  const { toast } = useToast()

  // Simple slugify helper to align category names with filter ids
  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[\s_/]+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/--+/g, "-")
      .replace(/^-+|-+$/g, "")

  // Load products from API (if available)
  useEffect(() => {
    ;(async () => {
      try {
        setIsLoadingProducts(true)
        const res = await fetch("/api/products", { cache: "no-store" })
        const data = await res.json()
        const products = (data?.products || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          image: Array.isArray(p.images) ? p.images[0] : (() => { 
            try { 
              const arr = JSON.parse(p.images || "[]"); 
              return arr?.[0] || getProductImage(p.id); 
            } catch { 
              return getProductImage(p.id); 
            } 
          })(),
          badge: p.badge || undefined,
          inStock: p.in_stock === 1 || p.in_stock === true || p.in_stock === "1",
          // Normalize category to slug (to match filter ids like "wedding-clothes", "gym-wear", etc.)
          category: (() => {
            const raw = String(p.category_name || "")
            if (!raw) return ""
            return slugify(raw)
          })(),
          brand: p.brand || "",
        }))
        if (products.length) {
          setLoadedProducts(products as any)
        }
      } catch {}
      finally {
        setIsLoadingProducts(false)
      }
    })()
  }, [])

  // Apply filters
  useEffect(() => {
    let source = loadedProducts && loadedProducts.length ? loadedProducts : allProducts
    let filtered = [...source]

    // Filter by search query
    if (searchQuery && searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query),
      )
    }

    if (filters) {
      // Filter by categories
      if (filters.categories.length > 0) {
        filtered = filtered.filter((product) => filters.categories.includes(product.category))
      }

      // Filter by brands
      if (filters.brands.length > 0) {
        filtered = filtered.filter((product) => filters.brands.includes(product.brand))
      }

      // Filter by price range
      if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000) {
        filtered = filtered.filter(
          (product) => product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1],
        )
      }

      // Filter by rating
      if (filters.rating.length > 0 && filters.rating[0] > 0) {
        filtered = filtered.filter((product) => {
          const { average } = getProductRating(product.id)
          return average >= filters.rating[0]
        })
      }
    }

    // Apply sorting
    const effectiveSort = sortByProp ?? internalSortBy
    switch (effectiveSort) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filtered.sort((a, b) => b.price - a.price)
        break
      case "newest":
        filtered.sort((a, b) => b.id - a.id)
        break
      default:
        // Keep original order for featured
        break
    }

    setFilteredProducts(filtered)
    // Reset pagination when filters/sort/search/source change
    setVisibleCount(8)
  }, [filters, sortByProp, internalSortBy, searchQuery, getProductRating, loadedProducts])

  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    })
    toast({
      title: t("addedToCartTitle"),
      description: `${product.name} ${t("addedToCartDesc")}`,
    })
  }

  const handleWishlistToggle = (product: any) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
      toast({
        title: t("removedFromWishlistTitle"),
        description: `${product.name} ${t("removedFromWishlistDesc")}`,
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
        title: t("addedToWishlistTitle"),
        description: `${product.name} ${t("addedToWishlistDesc")}`,
      })
    }
  }

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline text-sm text-muted-foreground font-medium">
            {t("showing")} {filteredProducts.length} {t("of")} {(loadedProducts && loadedProducts.length) ? loadedProducts.length : allProducts.length} {t("productsLower")}
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden sm:block">
          <Select value={sortByProp ?? internalSortBy} onValueChange={(v) => onSortChange ? onSortChange(v) : setInternalSortBy(v)}>
            <SelectTrigger className="w-48 rounded-full border-2 border-transparent focus:border-primary transition-all duration-300">
              <SelectValue placeholder={t("sortBy")} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="featured">{t("featured")}</SelectItem>
              <SelectItem value="price-low">{t("priceLowToHigh")}</SelectItem>
              <SelectItem value="price-high">{t("priceHighToLow")}</SelectItem>
              <SelectItem value="newest">{t("newest")}</SelectItem>
            </SelectContent>
          </Select>
          </div>
          <div className="hidden sm:flex items-center border-2 border-muted rounded-full overflow-hidden">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant={viewMode === "grid" ? "default" : "ghost"} 
                size="sm" 
                onClick={() => setViewMode("grid")}
                className="rounded-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                variant={viewMode === "list" ? "default" : "ghost"} 
                size="sm" 
                onClick={() => setViewMode("list")}
                className="rounded-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Products Grid/List */}
      <AnimatePresence mode="wait">
        {isLoadingProducts ? (
          <ProductGridSkeleton count={8} />
        ) : filteredProducts.length === 0 ? (
          <motion.div 
            className="text-center py-16"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-muted-foreground text-lg mb-4">{t("noProductsFound")}</p>
            <p className="text-sm text-muted-foreground">{t("tryAdjustFilters")}</p>
          </motion.div>
        ) : (
          <>
          <motion.div
            className={
              viewMode === "grid"
                ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 lg:gap-6"
                : "grid grid-cols-1 gap-4"
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {filteredProducts.slice(0, visibleCount).map((product, index) => {

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <Card
                    className={`group hover:shadow-lg transition-all duration-300 border border-border hover:border-primary/30 rounded-lg overflow-hidden bg-white dark:bg-gray-900 flex flex-col h-full ${
                      viewMode === "list" ? "flex-row" : ""
                    }`}
                  >
                    <CardContent className="p-0 flex-shrink-0">
                      <div
                        className={`relative overflow-hidden bg-muted flex items-center justify-center ${
                          viewMode === "list" ? "w-40 aspect-[3/4]" : "w-full aspect-[3/4]"
                        }`}
                      >
                        <Link href={`/products/${product.id}`}>
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.3 }}
                            className="w-full h-full"
                          >
                            <Image
                              src={product.image || "/products/shoe1.jpg"}
                              alt={product.name}
                              width={300}
                              height={400}
                              className="object-cover w-full h-full p-0"
                              priority={index < 4}
                              loading={index < 4 ? "eager" : "lazy"}
                              placeholder="blur"
                              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                            />
                          </motion.div>
                        </Link>
                        
                        <motion.div
                          className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          initial={{ opacity: 0, x: 20 }}
                          whileHover={{ opacity: 1, x: 0 }}
                        >
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button
                              size="icon"
                              variant="secondary"
                              className={`opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-full shadow-lg backdrop-blur-sm h-9 w-9 sm:h-10 sm:w-10 min-h-[36px] min-w-[36px] touch-manipulation ${
                                isInWishlist(product.id) ? "text-red-500 bg-red-50" : "bg-white/90"
                              }`}
                              onClick={() => handleWishlistToggle(product)}
                            >
                              <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                            </Button>
                          </motion.div>
                          
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button
                              size="icon"
                              variant="secondary"
                              className="opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-full shadow-lg backdrop-blur-sm bg-white/90 h-9 w-9 sm:h-10 sm:w-10 min-h-[36px] min-w-[36px] touch-manipulation"
                              asChild
                            >
                              <Link href={`/products/${product.id}`}>
                                <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
                              </Link>
                            </Button>
                          </motion.div>
                        </motion.div>
                        
                        {!product.inStock && (
                          <motion.div 
                            className="absolute inset-0 bg-black/60 flex items-center justify-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <div className="text-center">
                              <Badge variant="destructive" className="mb-2 rounded-full">
                                {t("outOfStock")}
                              </Badge>
                              <p className="text-white text-xs">{t("addToWishlist")}</p>
                            </div>
                          </motion.div>
                        )}
                      </div>
                  {viewMode === "list" && (
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between h-full">
                        <div className="flex-1 min-w-0 pr-6">
                          <Link href={`/products/${product.id}`} className="focus-ring">
                            <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors line-clamp-2 cursor-pointer hover-underline">
                              {product.name}
                            </h3>
                          </Link>
                          {/* ratings removed */}
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-2xl font-bold text-primary">{product.price} SAR</span>
                            {product.badge && (
                              <Badge variant="secondary" className="rounded-full text-xs">
                                {product.badge}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {product.category === "underwear" && t("listUnderwear")}
                            {product.category === "abayas" && t("listAbayas")}
                            {product.category === "accessories" && t("listAccessories")}
                            {product.category === "gym" && t("listGym")}
                            {product.category === "wedding" && t("listWedding")}
                            {!product.category && t("listDefault")}
                          </p>
                          <div className="flex items-center space-x-2">
                            <div
                              className={`flex items-center text-xs px-2 py-1 rounded-full ${
                                product.inStock ? "text-green-700 bg-green-100" : "text-red-700 bg-red-100"
                              }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full mr-1 ${product.inStock ? "bg-green-500" : "bg-red-500"}`}
                              ></div>
                              {product.inStock ? t("inStock") : t("outOfStock")}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col space-y-3 flex-shrink-0">
                          <Button
                            size="default"
                            disabled={!product.inStock}
                            onClick={() => handleAddToCart(product)}
                            className="min-w-[140px] sm:min-w-[160px] h-11 sm:h-12 min-h-[44px] text-sm sm:text-base touch-manipulation"
                          >
                            <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                            {product.inStock ? t("addToCart") : t("outOfStock")}
                          </Button>
                          <Button
                            size="default"
                            variant="outline"
                            onClick={() => handleWishlistToggle(product)}
                            className={`min-w-[140px] sm:min-w-[160px] h-11 sm:h-12 min-h-[44px] text-sm sm:text-base touch-manipulation ${isInWishlist(product.id) ? "text-red-500 border-red-200" : ""}`}
                          >
                            <Heart className={`h-4 w-4 sm:h-5 sm:w-5 mr-2 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                            {isInWishlist(product.id) ? t("inWishlist") : t("addToWishlist")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
                    {viewMode === "grid" && (
                      <>
                        <div className="p-2.5 sm:p-4 flex flex-col">
                          <Link href={`/products/${product.id}`} className="focus-ring">
                            <h3 className="font-semibold text-[12px] sm:text-base mb-1.5 sm:mb-2 hover:text-primary transition-colors cursor-pointer line-clamp-2 hover-underline leading-tight min-h-[32px] sm:min-h-[44px]">
                              {product.name}
                            </h3>
                          </Link>
                          <div className="flex items-center justify-between mb-1.5 sm:mb-2 min-h-[20px] sm:min-h-[24px]">
                            <div className="flex items-center space-x-2 flex-wrap gap-1">
                              <span className="text-[12px] sm:text-base font-bold text-primary">{product.price} SAR</span>
                              {product.badge && (
                                <Badge variant="outline" className="text-[9px] sm:text-xs rounded-full border-primary/30 text-primary px-2 py-0.5">
                                  {product.badge}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <CardFooter className="p-2.5 sm:p-4 pt-0 mt-auto">
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button 
                              className="w-full rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg h-9 sm:h-11 text-[11px] sm:text-sm font-medium min-h-[36px] sm:min-h-[44px] touch-manipulation" 
                              disabled={!product.inStock} 
                              onClick={() => handleAddToCart(product)}
                              size="sm"
                            >
                              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                              {product.inStock ? t("addToCart") : t("outOfStock")}
                            </Button>
                          </motion.div>
                        </CardFooter>
                      </>
                    )}
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
          {/* Load more */}
          {filteredProducts.length > visibleCount && (
            <div className="flex justify-center mt-4">
              <Button variant="outline" className="rounded-full" onClick={() => setVisibleCount((c) => c + 8)}>
                {t("loadMore")}
              </Button>
            </div>
          )}
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
