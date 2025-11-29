"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCart } from "@/components/cart-provider"
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export function CartSidebar() {
  const { items, updateQuantity, removeItem, total } = useCart()
  const cartItemsCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-10 w-10 sm:h-11 sm:w-11 min-h-[44px] min-w-[44px]">
          <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
          {cartItemsCount > 0 && (
            <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-5 w-5 sm:h-6 sm:w-6 rounded-full p-0 flex items-center justify-center text-[10px] sm:text-xs">
              {cartItemsCount}
            </Badge>
          )}
          <span className="sr-only">Shopping cart</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg p-4 sm:p-6">
        <SheetHeader className="mb-4 sm:mb-6">
          <SheetTitle className="text-lg sm:text-xl">Shopping Cart ({cartItemsCount})</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4 sm:space-y-6 py-8 sm:py-12">
            <ShoppingCart className="h-20 w-20 sm:h-24 sm:w-24 text-muted-foreground" />
            <p className="text-muted-foreground text-base sm:text-lg">Your cart is empty</p>
            <Button asChild className="h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation px-6 sm:px-8">
              <Link href="/products">Start Shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <ScrollArea className="flex-1 pr-2 sm:pr-4">
              <div className="space-y-3 sm:space-y-4 py-2 sm:py-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      width={70}
                      height={70}
                      className="rounded-md object-cover shrink-0 w-16 h-16 sm:w-20 sm:h-20"
                    />
                    <div className="flex-1 space-y-2 min-w-0">
                      <h4 className="font-medium text-sm sm:text-base line-clamp-2">{item.name}</h4>
                      <p className="text-sm sm:text-base font-bold">{item.price} SAR</p>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 sm:h-9 sm:w-9 bg-transparent min-h-[32px] min-w-[32px] touch-manipulation"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-sm sm:text-base font-medium w-10 sm:w-12 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 sm:h-9 sm:w-9 bg-transparent min-h-[32px] min-w-[32px] touch-manipulation"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right space-y-2 shrink-0">
                      <p className="font-bold text-sm sm:text-base">{(item.price * item.quantity).toFixed(2)} SAR</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-destructive hover:text-destructive min-h-[32px] min-w-[32px] touch-manipulation"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="border-t pt-4 sm:pt-6 space-y-4">
              <div className="flex justify-between font-bold text-base sm:text-lg">
                <span>Total: {total.toFixed(2)} SAR</span>
              </div>
              <div className="space-y-3">
                <Button className="w-full h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation" asChild>
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button className="w-full bg-transparent h-11 sm:h-12 min-h-[44px] text-sm sm:text-base font-semibold touch-manipulation" variant="outline" asChild>
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
