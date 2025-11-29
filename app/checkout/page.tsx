"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/components/cart-provider"
import { useAuth } from "@/components/auth-provider"
import { useCoupon } from "@/components/coupon-provider"
import { useOrders } from "@/components/order-provider"
import { PayTabsIntegration } from "@/components/paytabs-integration"
import { PaymentMethods } from "@/components/payment-methods"
import { MaroufPayment } from "@/components/marouf-payment"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/components/language-provider"
import { CreditCard, Smartphone, Building, Banknote, Lock, MapPin, Tag, X, Percent, Shield } from "lucide-react"
import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user, isLoading: authLoading } = useAuth()
  const { applyCoupon, removeCoupon, calculateDiscount, appliedCoupon } = useCoupon()
  const { addOrder } = useOrders()
  const { toast } = useToast()
  const { t, lang } = useLanguage()
  const router = useRouter()

  // Show loading state while auth is being checked
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-64 mx-auto"></div>
            <div className="h-4 bg-muted rounded w-96 mx-auto"></div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // If no user (shouldn't happen due to middleware, but handle gracefully)
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">{t("pleaseSignIn")}</h1>
          <p className="text-muted-foreground mb-6">{t("signInToCheckout")}</p>
          <div className="space-x-4">
            <Button asChild>
              <Link href={`/auth?next=${encodeURIComponent("/checkout")}`}>{t("signInSignUp")}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/products">{t("continueShopping")}</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Coupon state
  const [couponCode, setCouponCode] = useState("")
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)

  // Shipping Information
  const [firstName, setFirstName] = useState(user?.name?.split(" ")[0] || "")
  const [lastName, setLastName] = useState(user?.name?.split(" ")[1] || "")
  const [email, setEmail] = useState(user?.email || "")
  const [phone, setPhone] = useState(user?.phone || "")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [zipCode, setZipCode] = useState("")
  const [country, setCountry] = useState("Saudi Arabia")

  // Payment Information
  const [paymentMethod, setPaymentMethod] = useState<"paytabs" | "marouf" | "card" | "cod">("paytabs")
  const [cardNumber, setCardNumber] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")
  const [cardName, setCardName] = useState("")

  const [orderNotes, setOrderNotes] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const shippingCost: number = 0 // Free shipping for Saudi Arabia
  const tax = total * 0.15 // 15% VAT for Saudi Arabia
  const discount = calculateDiscount(total)
  const finalTotal = total + shippingCost + tax - discount

  // Update form fields when user data loads
  useEffect(() => {
    if (user) {
      const nameParts = user.name?.split(" ") || []
      setFirstName(nameParts[0] || "")
      setLastName(nameParts.slice(1).join(" ") || "")
      setEmail(user.email || "")
      setPhone(user.phone || "")
    }
  }, [user])

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast({
        title: t("enterCouponCode"),
        variant: "destructive",
      })
      return
    }

    setIsApplyingCoupon(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const result = applyCoupon(couponCode)

    if (result.success) {
      toast({
        title: t("couponApplied"),
        description: result.message,
      })
      setCouponCode("")
    } else {
      toast({
        title: t("invalidCoupon"),
        description: result.message,
        variant: "destructive",
      })
    }

    setIsApplyingCoupon(false)
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    toast({
      title: t("couponRemoved"),
      description: t("couponRemovedDesc"),
    })
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // For Cash on Delivery and Card payments, validate form and create order directly
    if (paymentMethod === "cod" || paymentMethod === "card") {
      setIsProcessing(true)

      // Validate card details if card payment
      if (paymentMethod === "card") {
        if (!cardNumber || !cardName || !expiryDate || !cvv) {
          toast({
            title: t("paymentFailed"),
            description: lang === "ar" ? "يرجى إكمال تفاصيل البطاقة" : "Please complete card details",
            variant: "destructive",
          })
          setIsProcessing(false)
          return
        }
      }

      // Create order (local state)
      const orderId = addOrder({
        status: paymentMethod === "cod" ? "pending" : "processing",
        total: finalTotal,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        shippingAddress: {
          firstName,
          lastName,
          address,
          city,
          state,
          zipCode,
          country,
        },
        paymentMethod: paymentMethod === "cod" ? "cash_on_delivery" : "card",
        couponCode: appliedCoupon?.code,
        discount,
      })

      // Fire server-side email notification
      try {
        const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0)
        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            items: items.map((item) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
            })),
            shippingAddress: { firstName, lastName, address, city, state, zipCode, country },
            paymentMethod: paymentMethod === "cod" ? "cash_on_delivery" : "card",
            notes: orderNotes || undefined,
            couponCode: appliedCoupon?.code || undefined,
            totals: {
              subtotal,
              tax,
              shipping: shippingCost,
              discount,
              total: finalTotal,
              currency: "SAR",
            },
          }),
        })
      } catch (err) {
        // Non-fatal: order exists locally; just inform user
        console.error("Order email failed:", err)
      }

      toast({
        title: t("orderCreated"),
        description: `${t("orderCreatedDesc")} ${orderId}`,
      })

      // Clear cart and coupon, then go to confirmation page
      clearCart()
      if (appliedCoupon) removeCoupon()
      setIsProcessing(false)
      router.push(`/checkout/success/${encodeURIComponent(orderId)}`)
      return
    }

    // For other payment methods that require payment gateway, show payment integration
    // The payment gateway components (PayTabs, Marouf) will handle the order creation
    setIsProcessing(false)
  }

  const handlePayTabsSuccess = (paymentData: any) => {
    toast({
      title: t("paymentSuccessful"),
      description: t("paymentSuccessfulDesc"),
    })
    
    clearCart()
    if (appliedCoupon) {
      removeCoupon()
    }
    router.push("/orders")
  }

  const handlePayTabsError = (error: any) => {
    toast({
      title: t("paymentFailed"),
      description: error.message || t("paymentFailedDesc"),
      variant: "destructive",
    })
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">{t("yourCartEmpty")}</h1>
          <p className="text-muted-foreground mb-6">{t("addItemsBeforeCheckout")}</p>
          <Button asChild>
            <Link href="/products">{t("continueShopping")}</Link>
          </Button>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <motion.div
          className="mb-6 sm:mb-8 px-2 sm:px-0"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 font-display text-primary">{t("checkout")}</h1>
          <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">{t("completePurchase")}</p>
        </motion.div>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Left Column - Forms */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Information */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="border-2 border-primary/20 rounded-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-xl">
                      <MapPin className="h-6 w-6 text-primary" />
                      <span>{t("shippingInformation")}</span>
                    </CardTitle>
                  </CardHeader>
                <CardContent className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="text-sm sm:text-base">{t("firstName")} *</Label>
                      <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="h-11 sm:h-12 text-base min-h-[44px]" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="text-sm sm:text-base">{t("lastName")} *</Label>
                      <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required className="h-11 sm:h-12 text-base min-h-[44px]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm sm:text-base">{t("email")} *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-11 sm:h-12 text-base min-h-[44px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm sm:text-base">{t("phoneNumber")} *</Label>
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t("enterPhoneNumber")}
                        required
                        className="h-11 sm:h-12 text-base min-h-[44px]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-sm sm:text-base">{t("address")} *</Label>
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t("addressPlaceholder")}
                      required
                      className="h-11 sm:h-12 text-base min-h-[44px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city" className="text-sm sm:text-base">{t("city")} *</Label>
                      <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required className="h-11 sm:h-12 text-base min-h-[44px]" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state" className="text-sm sm:text-base">{t("state")} *</Label>
                      <Select value={state} onValueChange={setState} required>
                        <SelectTrigger className="h-11 sm:h-12 text-base min-h-[44px]">
                          <SelectValue placeholder={t("selectProvince")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="riyadh">Riyadh</SelectItem>
                          <SelectItem value="makkah">Makkah</SelectItem>
                          <SelectItem value="eastern">Eastern Province</SelectItem>
                          <SelectItem value="asir">Asir</SelectItem>
                          <SelectItem value="jazan">Jazan</SelectItem>
                          <SelectItem value="medina">Medina</SelectItem>
                          <SelectItem value="qassim">Qassim</SelectItem>
                          <SelectItem value="hail">Hail</SelectItem>
                          <SelectItem value="tabuk">Tabuk</SelectItem>
                          <SelectItem value="northern">Northern Borders</SelectItem>
                          <SelectItem value="najran">Najran</SelectItem>
                          <SelectItem value="al-baha">Al Baha</SelectItem>
                          <SelectItem value="al-jouf">Al Jouf</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zipCode" className="text-sm sm:text-base">{t("zipCode")} *</Label>
                      <Input id="zipCode" value={zipCode} onChange={(e) => setZipCode(e.target.value)} required className="h-11 sm:h-12 text-base min-h-[44px]" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-sm sm:text-base">{t("country")}</Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger className="h-11 sm:h-12 text-base min-h-[44px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Saudi Arabia">Saudi Arabia</SelectItem>
                        <SelectItem value="UAE">United Arab Emirates</SelectItem>
                        <SelectItem value="Kuwait">Kuwait</SelectItem>
                        <SelectItem value="Qatar">Qatar</SelectItem>
                        <SelectItem value="Bahrain">Bahrain</SelectItem>
                        <SelectItem value="Oman">Oman</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              </motion.div>

              {/* Payment Method */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Card className="border-2 border-primary/20 rounded-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-xl">
                      <Lock className="h-6 w-6 text-primary" />
                      <span>{t("paymentMethod")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PaymentMethods 
                      selectedMethod={paymentMethod}
                      onMethodChange={setPaymentMethod}
                    />

                    {/* Cash on Delivery Information */}
                    {paymentMethod === "cod" && (
                      <div className="mt-4 sm:mt-6 p-4 sm:p-5 bg-blue-50 dark:bg-blue-950/30 border-2 border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="flex items-start gap-3 sm:gap-4">
                          <Banknote className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 text-sm sm:text-base">{t("cashOnDelivery")}</h4>
                            <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                              {t("codInfo")}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PayTabs Integration */}
                    {paymentMethod === "paytabs" && (
                      <PayTabsIntegration
                        amount={finalTotal}
                        currency="SAR"
                        orderId={`ORD-${Date.now()}`}
                        customerInfo={{
                          name: `${firstName} ${lastName}`,
                          email: email,
                          phone: phone,
                        }}
                        onSuccess={handlePayTabsSuccess}
                        onError={handlePayTabsError}
                      />
                    )}

                    {/* Marouf Integration */}
                    {paymentMethod === "marouf" && (
                      <MaroufPayment
                        amount={finalTotal}
                        currency="SAR"
                        orderId={`ORD-${Date.now()}`}
                        customerInfo={{
                          name: `${firstName} ${lastName}`,
                          email: email,
                          phone: phone,
                        }}
                        onSuccess={handlePayTabsSuccess}
                        onError={handlePayTabsError}
                      />
                    )}

                    {/* Card Payment Details */}
                    {paymentMethod === "card" && (
                      <div className="space-y-4 p-4 sm:p-6 bg-muted/50 rounded-xl mt-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardName" className="text-sm sm:text-base">Cardholder Name *</Label>
                          <Input
                            id="cardName"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="John Doe"
                            required
                            className="rounded-lg h-11 sm:h-12 text-base min-h-[44px]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber" className="text-sm sm:text-base">Card Number *</Label>
                          <Input
                            id="cardNumber"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="1234 5678 9012 3456"
                            required
                            className="rounded-lg h-11 sm:h-12 text-base min-h-[44px]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="expiryDate" className="text-sm sm:text-base">Expiry Date *</Label>
                            <Input
                              id="expiryDate"
                              value={expiryDate}
                              onChange={(e) => setExpiryDate(e.target.value)}
                              placeholder="MM/YY"
                              required
                              className="rounded-lg h-11 sm:h-12 text-base min-h-[44px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cvv" className="text-sm sm:text-base">CVV *</Label>
                            <Input
                              id="cvv"
                              value={cvv}
                              onChange={(e) => setCvv(e.target.value)}
                              placeholder="123"
                              required
                              className="rounded-lg h-11 sm:h-12 text-base min-h-[44px]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Order Notes */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Card className="border-2 border-primary/20 rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-xl">{t("orderNotes")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder={t("orderNotesPlaceholder")}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      rows={4}
                      className="rounded-xl min-h-[100px] text-base resize-none"
                    />
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <Card className="sticky top-4 border-2 border-primary/20 rounded-2xl">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg sm:text-xl">{t("orderSummary")}</CardTitle>
                  </CardHeader>
                <CardContent className="space-y-4 sm:space-y-5">
                  {/* Order Items */}
                  <div className="space-y-3 sm:space-y-4">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 sm:gap-4">
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0">
                          <Image
                            src={item.image || "/products/shoe1.jpg"}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="rounded-md object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm sm:text-base line-clamp-2">{item.name}</h4>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-1">{lang === "ar" ? `الكمية: ${item.quantity}` : `Qty: ${item.quantity}`}</p>
                        </div>
                        <span className="font-medium text-sm sm:text-base shrink-0">{(item.price * item.quantity).toFixed(2)} SAR</span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Coupon Section */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{t("couponCode")}</span>
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-accent/20 border-2 border-accent rounded-xl">
                        <div className="flex items-center space-x-2">
                          <Percent className="h-4 w-4 text-accent-foreground" />
                          <div>
                            <span className="font-medium text-accent-foreground">{appliedCoupon.code}</span>
                            <p className="text-xs text-muted-foreground">{appliedCoupon.description}</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveCoupon}
                          className="hover:bg-accent/30"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <Input
                          placeholder={t("enterCouponCode")}
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          className="flex-1 rounded-xl h-11 sm:h-12 text-base min-h-[44px]"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleApplyCoupon}
                          disabled={isApplyingCoupon}
                          className="rounded-xl border-2 hover:bg-accent/10 h-11 sm:h-12 min-h-[44px] text-sm sm:text-base touch-manipulation w-full sm:w-auto"
                        >
                          {isApplyingCoupon ? t("applying") : t("apply")}
                        </Button>
                      </div>
                    )}

                    {/* Demo Coupons */}
                    <div className="p-3 bg-primary/5 border-2 border-primary/20 rounded-xl">
                      <p className="text-xs font-medium text-foreground mb-2">{t("demoCoupons")}</p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex justify-between">
                          <Badge variant="outline" className="text-xs bg-accent/10 border-accent/30">
                            WELCOME10
                          </Badge>
                          <span>10% {t("offOrders")} 50+ SAR</span>
                        </div>
                        <div className="flex justify-between">
                          <Badge variant="outline" className="text-xs bg-accent/10 border-accent/30">
                            SAVE20
                          </Badge>
                          <span>20 SAR {t("offOrders")} 100+ SAR</span>
                        </div>
                        <div className="flex justify-between">
                          <Badge variant="outline" className="text-xs bg-accent/10 border-accent/30">
                            BIGDEAL
                          </Badge>
                          <span>25% {t("offOrders")} 200+ SAR</span>
                        </div>
                        <div className="flex justify-between">
                          <Badge variant="outline" className="text-xs bg-accent/10 border-accent/30">
                            FREESHIP
                          </Badge>
                          <span>{t("free")} {t("shipping")}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Order Totals */}
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>{t("subtotal")}</span>
                      <span className="font-medium">{total.toFixed(2)} SAR</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>{t("shipping")}</span>
                      <span className="font-medium">{shippingCost === 0 ? t("free") : `${shippingCost.toFixed(2)} SAR`}</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>{t("vat")}</span>
                      <span className="font-medium">{tax.toFixed(2)} SAR</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-accent-foreground font-medium text-sm sm:text-base">
                        <span>{t("discount")} ({appliedCoupon?.code})</span>
                        <span>-{discount.toFixed(2)} SAR</span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex justify-between font-bold text-lg sm:text-xl">
                      <span>{t("total")}</span>
                      <div className="text-right">
                        <span className="text-primary">{finalTotal.toFixed(2)} SAR</span>
                        {discount > 0 && (
                          <div className="text-xs sm:text-sm text-accent-foreground font-normal mt-1">{t("youSave")} {discount.toFixed(2)} SAR!</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button 
                      type="submit" 
                      className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg h-12 sm:h-14 min-h-[48px] text-base sm:text-lg font-semibold touch-manipulation" 
                      size="lg" 
                      disabled={isProcessing || (paymentMethod === "paytabs" || paymentMethod === "marouf")}
                    >
                      {isProcessing ? t("processing") : `${t("placeOrder")} - ${finalTotal.toFixed(2)} SAR`}
                    </Button>
                  </motion.div>

                  <p className="text-xs sm:text-sm text-muted-foreground text-center px-2 leading-relaxed">
                    {t("termsAndPrivacy")}{" "}
                    <Link href="/terms" className="text-primary hover:underline">
                      {t("termsOfService")}
                    </Link>{" "}
                    {t("and")}{" "}
                    <Link href="/privacy" className="text-primary hover:underline">
                      {t("privacyPolicy")}
                    </Link>
                    .
                  </p>
                </CardContent>
              </Card>
              </motion.div>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  )
}
