import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { FeaturedProducts } from "@/components/featured-products"
import { Categories } from "@/components/categories"
import { Footer } from "@/components/footer"
import { CouponBanner } from "@/components/coupon-banner"
import { AboutSection } from "@/components/about-section"
import { HomeMobile } from "@/components/home-mobile"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Mobile redesigned experience */}
        <HomeMobile />
        {/* Desktop / larger screens retain existing layout */}
        <div className="hidden md:block">
          <HeroSection />
          <div className="container mx-auto px-4">
            <CouponBanner />
          </div>
          <Categories />
          {/* Show products immediately after categories */}
          <FeaturedProducts />
          <AboutSection />
        </div>
      </main>
      <Footer />
      {/* WhatsApp floating button removed; now integrated into AI chat widget */}
    </div>
  )
}
