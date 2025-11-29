import type React from "react"
import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque } from 'next/font/google'
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { CartProvider } from "@/components/cart-provider"
import { AuthProvider } from "@/components/auth-provider"
import { WishlistProvider } from "@/components/wishlist-provider"
import { ReviewsProvider } from "@/components/reviews-provider"
import { CouponProvider } from "@/components/coupon-provider"
import { OrderProvider } from "@/components/order-provider"
import { LanguageProvider } from "@/components/language-provider"
import AIChatWidget from "@/components/ai-chat-widget"

// Modern, clean font: Bricolage Grotesque
const bricolage = Bricolage_Grotesque({ 
  subsets: ["latin"], 
  variable: "--font-bricolage",
  weight: ['200', '300', '400', '500', '600', '700', '800'],
  display: 'swap',
  // Avoid DevTools warning when preloaded font is not used immediately
  preload: false,
})

export const metadata: Metadata = {
  title: {
    default: "Shoe Club — Premium Footwear & Accessories",
    template: "%s | Shoe Club"
  },
  description: "Shoe Club is your destination for slides, loafers, pumps, court shoes, ankle boots, sneakers, gents shoes, imported & bridal heels, bags and clearance footwear deals.",
  keywords: ["shoe club","shoes","footwear","sneakers","boots","heels","loafers","pumps","court shoes","ankle boots","clearance","bags"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com'),
  alternates: { canonical: '/' },
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/favicon.svg' }],
  }
}

// Ensure proper mobile scaling and layout on all devices
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Site now English-only; remove RTL/Arabic defaults.
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${bricolage.variable} antialiased`}>
      <body>
        <link rel="canonical" href={(process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com').replace(/\/$/, '') + '/'} />
        <LanguageProvider>
          <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
            <AuthProvider>
              <ReviewsProvider>
                <WishlistProvider>
                  <CouponProvider>
                    <OrderProvider>
                      <CartProvider>
                        {children}
                        <Toaster />
                        <AIChatWidget />
                      </CartProvider>
                    </OrderProvider>
                  </CouponProvider>
                </WishlistProvider>
              </ReviewsProvider>
            </AuthProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
