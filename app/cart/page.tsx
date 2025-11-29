"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/components/cart-provider"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12 sm:py-16">
          <div className="text-center space-y-6 sm:space-y-8">
            <ShoppingBag className="h-20 w-20 sm:h-24 sm:w-24 mx-auto text-muted-foreground" />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base px-4">
              Looks like you haven't added any items to your cart yet. Start shopping to fill it up!
            </p>
            <Button asChild className="h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation px-6 sm:px-8">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8 px-2 sm:px-0">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      width={100}
                      height={100}
                      className="rounded-lg object-cover w-20 h-20 sm:w-24 sm:h-24 shrink-0"
                    />
                    <div className="flex-1 min-w-0 w-full sm:w-auto">
                      <h3 className="font-semibold text-base sm:text-lg mb-2 line-clamp-2">{item.name}</h3>
                      <p className="text-base sm:text-lg font-bold mb-3 sm:mb-0">{item.price} SAR</p>
                      {/* Mobile: Quantity controls below price */}
                      <div className="flex items-center justify-between sm:hidden mb-3">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="h-9 w-9 min-h-[36px] min-w-[36px] touch-manipulation"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, Number.parseInt(e.target.value) || 1)}
                            className="w-16 h-9 text-center text-sm"
                            min="1"
                          />
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-9 w-9 min-h-[36px] min-w-[36px] touch-manipulation"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="text-destructive hover:text-destructive h-9 w-9 min-h-[36px] min-w-[36px] touch-manipulation"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {/* Desktop: Quantity controls on the right */}
                      <div className="hidden sm:flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="h-9 w-9 min-h-[36px] min-w-[36px]"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, Number.parseInt(e.target.value) || 1)}
                          className="w-20 text-center h-9"
                          min="1"
                        />
                        <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-9 w-9 min-h-[36px] min-w-[36px]"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col items-end text-right space-y-2 shrink-0">
                      <p className="font-bold text-lg">{(item.price * item.quantity).toFixed(2)} SAR</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-destructive hover:text-destructive h-9 w-9 min-h-[36px] min-w-[36px]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    {/* Mobile: Total price */}
                    <div className="sm:hidden w-full flex justify-between items-center pt-2 border-t">
                      <span className="text-sm text-muted-foreground">Total:</span>
                      <p className="font-bold text-lg">{(item.price * item.quantity).toFixed(2)} SAR</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg sm:text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm sm:text-base">
                  <span>Subtotal</span>
                  <span className="font-medium">{total.toFixed(2)} SAR</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span>Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span>Tax (15%)</span>
                  <span className="font-medium">{(total * 0.15).toFixed(2)} SAR</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg sm:text-xl">
                  <span>Total</span>
                  <span className="text-primary">{(total * 1.15).toFixed(2)} SAR</span>
                </div>
                <Button className="w-full h-12 sm:h-14 min-h-[48px] text-base sm:text-lg font-semibold touch-manipulation" size="lg" asChild>
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
                <p className="text-xs sm:text-sm text-center text-muted-foreground mt-2 px-2">
                  Secure checkout • Free shipping on orders over 200 SAR
                </p>
                <Button variant="outline" className="w-full bg-transparent h-11 sm:h-12 min-h-[44px] text-sm sm:text-base touch-manipulation" asChild>
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
