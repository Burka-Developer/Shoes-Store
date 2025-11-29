"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Star, Heart, ShoppingCart, Minus, Plus, ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useCart } from "@/components/cart-provider"
import { useWishlist } from "@/components/wishlist-provider"
import { useReviews } from "@/components/reviews-provider"
import { useToast } from "@/hooks/use-toast"
import { ReviewForm } from "@/components/review-form"
import { ReviewsList } from "@/components/reviews-list"
import { RelatedProducts } from "@/components/related-products"
import RatingSummary from "@/components/rating-summary"

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>()
  const productId = Number.parseInt((params as any)?.id ?? "0")
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState<string>("")
  const [selectedColor, setSelectedColor] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [productData, setProductData] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  // Validate productId
  useEffect(() => {
    if (!productId || isNaN(productId) || productId <= 0) {
      setError("Invalid product ID")
      setLoading(false)
      setProductData(null)
    }
  }, [productId])

  const { addItem } = useCart()
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist()
  const { getProductRating } = useReviews()

  useEffect(() => {
    if (!productId || isNaN(productId) || productId <= 0) {
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch(`/api/products/${productId}`, { cache: "no-store" })
        if (!res.ok) {
          if (res.status === 404) {
            if (!cancelled) {
              setProductData(null)
              setError("Product not found")
            }
          } else {
            if (!cancelled) {
              setError("Failed to load product. Please try again.")
            }
          }
          return
        }
        const data = await res.json()
        const found = data?.product
        if (!cancelled && found) {
          // Normalize fields expected by UI
          const images = Array.isArray(found.images)
            ? found.images
            : (() => { try { return JSON.parse(found.images || "[]") } catch { return [] } })()
          const features = Array.isArray(found.features)
            ? found.features
            : (() => { try { return JSON.parse(found.features || "[]") } catch { return [] } })()
          const specifications = typeof found.specifications === "object" && found.specifications !== null
            ? found.specifications
            : (() => { try { return JSON.parse(found.specifications || "{}") } catch { return {} } })()

          const sizes: string[] = Array.isArray((found as any).sizes)
            ? (found as any).sizes
            : (() => { try { return JSON.parse((found as any).sizes || "[]") } catch { return [] } })()
          const colors: string[] = Array.isArray((found as any).colors)
            ? (found as any).colors
            : (() => { try { return JSON.parse((found as any).colors || "[]") } catch { return [] } })()

          setProductData({
            id: found.id,
            name: found.name,
            price: found.price,
            originalPrice: found.original_price ?? found.originalPrice ?? null,
            images: images.length ? images : ["/products/shoe1.jpg"],
            badge: found.badge || undefined,
            inStock: found.in_stock === 1 || found.inStock === true,
            category: found.category_name || "",
            categoryId: found.category_id || null,
            brand: found.brand || "",
            description: found.description || "",
            features,
            specifications,
            sizes,
            colors,
          })
          setSelectedImage(0)
          // Preselect first options if present
          if (sizes && sizes.length) setSelectedSize(String(sizes[0]))
          if (colors && colors.length) setSelectedColor(String(colors[0]))
        } else if (!cancelled && !found) {
          setProductData(null)
          setError("Product not found")
        }
      } catch (e) {
        console.error("Error fetching product:", e)
        if (!cancelled) {
          setProductData(null)
          setError("Failed to load product. Please try again.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [productId])

  const product = useMemo(() => productData, [productData])

  // Handle product not found or error
  if (!loading && (!product || error)) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
          <p className="text-muted-foreground mb-8">
            {error || "The product you're looking for doesn't exist or has been removed."}
          </p>
          <div className="space-x-4">
            <Button asChild>
              <Link href="/products">Browse All Products</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Go Home</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const { average: rating, count: reviewCount } = product ? getProductRating(product.id) : { average: 0, count: 0 }

  const handleAddToCart = () => {
    if (!product) return
    for (let i = 0; i < quantity; i++) {
      addItem({ id: product.id, name: product.name, price: product.price, image: product.images[0] })
    }
    toast({
      title: "Added to cart!",
      description: `${quantity} ${product.name} added to your cart.`,
    })
  }

  const handleWishlistToggle = () => {
    if (!product) return
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist.`,
        variant: "destructive",
      })
    } else {
      addToWishlist({ id: product.id, name: product.name, price: product.price, image: product.images[0] })
      toast({
        title: "Added to wishlist!",
        description: `${product.name} has been added to your wishlist.`,
      })
    }
  }

  const savings = product && product.originalPrice && product.originalPrice > product.price
    ? (product.originalPrice - product.price)
    : 0
  const discountPercent = product && product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {loading && (
          <div className="py-24 text-center text-muted-foreground text-sm sm:text-base">Loading product…</div>
        )}
        {!loading && product && (
          <>
            {/* SEO Structured Data */}
            <script
              type="application/ld+json"
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org/',
                  '@type': 'Product',
                  name: product.name,
                  image: product.images,
                  description: product.description,
                  sku: `SKU-${String(product.id).padStart(6,'0')}`,
                  brand: { '@type': 'Brand', name: product.brand || 'Brand' },
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'SAR',
                    price: product.price,
                    availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                    url: `${(process.env.NEXT_PUBLIC_BASE_URL||'https://example.com').replace(/\/$/,'')}/products/${product.id}`,
                  },
                  aggregateRating: rating > 0 ? {
                    '@type': 'AggregateRating',
                    ratingValue: rating.toFixed(1),
                    reviewCount: reviewCount,
                  } : undefined,
                })
              }}
            />

            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6 flex-wrap gap-x-2">
              <Link href="/" className="hover:text-primary hover-underline focus-ring rounded min-h-[32px] flex items-center touch-manipulation">
                Home
              </Link>
              <span>/</span>
              <Link href="/products" className="hover:text-primary hover-underline focus-ring rounded min-h-[32px] flex items-center touch-manipulation">
                Products
              </Link>
              <span>/</span>
              {product.category ? (
                <Link href={`/collections/${String(product.category).toLowerCase().replace(/\s+/g, "-")}`} className="hover:text-primary hover-underline focus-ring rounded min-h-[32px] flex items-center touch-manipulation">
                  {product.category}
                </Link>
              ) : (
                <span>General</span>
              )}
              <span>/</span>
              <span className="text-foreground line-clamp-1">{product.name}</span>
            </div>

            {/* Back Button */}
            <Button variant="ghost" className="mb-4 sm:mb-6 h-9 sm:h-10 min-h-[44px] touch-manipulation" asChild>
              <Link href="/products">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                <span className="text-sm sm:text-base">Back to Products</span>
              </Link>
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
              {/* Product Images */}
              <div className="space-y-3 sm:space-y-4">
                <div className="group relative aspect-square overflow-hidden rounded-lg sm:rounded-xl border-2 border-border">
                  <Image
                    src={product.images[selectedImage] || "/placeholder.svg"}
                    alt={product.name}
                    width={500}
                    height={500}
                    className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 ease-out group-hover:scale-110"
                    priority
                  />
                  {/* subtle zoom indicator - hidden on mobile */}
                  <div className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-background/70 px-2 py-1 text-[11px] text-muted-foreground shadow-sm hidden sm:block">Hover to zoom</div>
                </div>
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3 lg:gap-4">
                    {product.images.map((image: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`aspect-square overflow-hidden rounded-lg border-2 transition-all touch-manipulation min-h-[60px] ${
                          selectedImage === index
                            ? "border-primary ring-2 ring-primary/20"
                            : "border-muted hover:border-primary/50 active:border-primary/30"
                        }`}
                      >
                        <Image
                          src={image || "/placeholder.svg"}
                          alt={`${product.name} ${index + 1}`}
                          width={100}
                          height={100}
                          className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-24 self-start pb-20 sm:pb-0 lg:pb-0">
                <div>
                  <div className="flex items-center flex-wrap gap-2 mb-3 sm:mb-4">
                    {product.badge && <Badge className="text-xs sm:text-sm">{product.badge}</Badge>}
                    {product.brand && <Badge variant="outline" className="text-xs sm:text-sm">{product.brand}</Badge>}
                  </div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 leading-tight">{product.name}</h1>
                  <div className="flex items-center flex-wrap gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 sm:h-5 sm:w-5 ${i < Math.floor(rating) ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      {rating > 0 ? `${rating} (${reviewCount} reviews)` : "No reviews yet"}
                    </span>
                  </div>

                  {/* Pricing Card */}
                  <div className="rounded-xl border p-4 sm:p-5 bg-gradient-to-b from-background to-muted/30 shadow-sm mb-4 sm:mb-6">
                    <div className="flex items-baseline flex-wrap gap-3 sm:gap-4">
                      <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">{Number(product.price).toFixed(2)} SAR</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <>
                          <span className="text-lg sm:text-xl lg:text-2xl text-muted-foreground line-through">{Number(product.originalPrice).toFixed(2)} SAR</span>
                          <Badge variant="destructive" className="text-[11px] sm:text-xs">-{discountPercent}%</Badge>
                        </>
                      )}
                    </div>
                    <div className="mt-2 text-xs sm:text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
                      <span>VAT included</span>
                      <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground/40" />
                      <span>Fast shipping</span>
                      {savings > 0 && (
                        <>
                          <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground/40" />
                          <span className="text-green-700 font-medium">You save {savings.toFixed(2)} SAR</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Variant selectors */}
                  <div className="space-y-4">
                    {Array.isArray((product as any).sizes) && (product as any).sizes.length > 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Select size</label>
                        <div className="flex flex-wrap gap-2">
                          {(product as any).sizes.map((s: string) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSelectedSize(s)}
                              className={`px-3 py-2 rounded-md border text-sm min-w-[44px] min-h-[36px] ${selectedSize === s ? "border-primary text-primary" : "border-muted"}`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray((product as any).colors) && (product as any).colors.length > 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Colors</label>
                        <div className="flex items-center gap-2">
                          {(product as any).colors.map((c: string) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setSelectedColor(c)}
                              aria-label={c}
                              title={c}
                              className={`h-7 w-7 rounded-full border-2 ${selectedColor === c ? "border-primary" : "border-muted"}`}
                              style={{ backgroundColor: c.match(/^#|rgb|hsl/) ? c : undefined }}
                            >
                              {!c.match(/^#|rgb|hsl/) && <span className="sr-only">{c}</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{product.description}</p>

                {/* Quantity and Add to Cart - Hidden on mobile (shown in sticky bar) */}
                <div className="space-y-4 hidden lg:block">
                  <div className="flex items-center space-x-4">
                    <span className="font-medium text-base">Quantity:</span>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1 || !product.inStock}
                        className="h-10 w-10 min-h-[44px] min-w-[44px]"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center font-medium text-base">{quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(quantity + 1)}
                        disabled={!product.inStock}
                        className="h-10 w-10 min-h-[44px] min-w-[44px]"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <Button size="lg" className="flex-1 h-12 sm:h-14 min-h-[48px] text-base sm:text-lg font-semibold touch-manipulation" onClick={handleAddToCart} disabled={!product.inStock}>
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      {product.inStock ? "Add to Cart" : "Out of Stock"}
                    </Button>
                    <Button
                      size="lg"
                      className="flex-1 h-12 sm:h-14 min-h-[48px] text-base sm:text-lg font-semibold touch-manipulation"
                      disabled={!product.inStock}
                      onClick={() => {
                        if (!product) return
                        addItem({ id: product.id, name: product.name, price: product.price, image: product.images[0] })
                        window.location.href = "/checkout"
                      }}
                    >
                      Buy Now
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={handleWishlistToggle}
                      className={`h-12 sm:h-14 min-h-[48px] min-w-[48px] touch-manipulation ${isInWishlist(product.id) ? "text-red-500 border-red-200" : ""}`}
                    >
                      <Heart className={`h-5 w-5 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                </div>

                {/* Stock Status */}
                <div
                  className={`flex items-center space-x-2 sm:space-x-3 p-3 sm:p-4 rounded-lg ${
                    product.inStock ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                  }`}
                >
                  <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full shrink-0 ${product.inStock ? "bg-green-500" : "bg-red-500"}`}></div>
                  <span className={`font-medium text-sm sm:text-base ${product.inStock ? "text-green-700" : "text-red-700"}`}>
                    {product.inStock ? "In Stock - Ready to Ship" : "Currently Out of Stock"}
                  </span>
                </div>

                {!product.inStock && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                    <p className="text-xs sm:text-sm text-yellow-800 leading-relaxed">
                      <strong>Don't worry!</strong> You can still add this item to your wishlist and we'll notify you when
                      it's back in stock.
                    </p>
                  </div>
                )}

                {/* Product Meta */}
                <div className="border-t pt-4 space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Category:</span>
                    {product.category ? (
                        <Link href={`/collections/${String(product.category).toLowerCase().replace(/\s+/g, "-")}`} className="text-primary hover:underline font-medium touch-manipulation">
                          {product.category}
                        </Link>
                      ) : (
                        <span>General</span>
                      )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Brand:</span>
                    <span className="font-medium">{product.brand || "N/A"}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">SKU:</span>
                    <span className="font-mono text-xs">SKU-{product.id.toString().padStart(6, "0")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky mobile Add to Cart bar */}
            <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 shadow-lg">
              <div className="container mx-auto px-3 sm:px-4 flex items-center gap-2 sm:gap-3 py-3 sm:py-4">
                <div className="flex items-center gap-2 border-r pr-2 sm:pr-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || !product.inStock}
                    aria-label="Decrease quantity"
                    className="h-9 w-9 sm:h-10 sm:w-10 min-h-[36px] min-w-[36px] touch-manipulation"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 sm:w-10 text-center font-semibold text-sm sm:text-base">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={!product.inStock}
                    aria-label="Increase quantity"
                    className="h-9 w-9 sm:h-10 sm:w-10 min-h-[36px] min-w-[36px] touch-manipulation"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button 
                  className="flex-1 h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation" 
                  onClick={handleAddToCart} 
                  disabled={!product.inStock}
                  size="lg"
                >
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  {product.inStock ? `Add • ${(product.price * quantity).toFixed(2)} SAR` : "Out of Stock"}
                </Button>
                <Button
                  className="flex-1 h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation"
                  disabled={!product.inStock}
                  onClick={() => {
                    if (!product) return
                    addItem({ id: product.id, name: product.name, price: product.price, image: product.images[0] })
                    window.location.href = "/checkout"
                  }}
                >
                  Buy Now
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleWishlistToggle}
                  className={`h-11 w-11 sm:h-12 sm:w-12 min-h-[44px] min-w-[44px] touch-manipulation ${isInWishlist(product.id) ? "text-red-500 border-red-200" : ""}`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`h-5 w-5 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                </Button>
              </div>
            </div>

            {/* Product Details Tabs */}
            <div className="mt-16">
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="specifications">Specifications</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews ({reviewCount})</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-4">Product Description</h3>
                      <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>
                      <h4 className="font-semibold mb-3">Key Features:</h4>
                      <ul className="space-y-3">
                        {product.features.map((feature: string, index: number) => (
                          <li key={index} className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="specifications" className="mt-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-4">Technical Specifications</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Object.entries(product.specifications as Record<string, string | number | boolean>).map(([key, value]) => (
                          <div key={key} className="flex justify-between py-3 border-b border-muted">
                            <span className="font-medium text-muted-foreground">{key}:</span>
                            <span className="font-medium text-right">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="reviews" className="mt-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-8">
                      <ReviewForm productId={product.id} productName={product.name} />
                      <ReviewsList productId={product.id} />
                    </div>
                    <div className="lg:col-span-1">
                      <RatingSummary productId={product.id} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Related Products */}
            {product && (
              <RelatedProducts
                currentProductId={product.id}
                categoryId={product.categoryId}
                categoryName={product.category}
                brand={product.brand}
                limit={8}
              />
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
