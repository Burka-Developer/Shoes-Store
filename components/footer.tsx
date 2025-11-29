"use client"

import Link from "next/link"
import { FaYoutube, FaFacebook, FaInstagram, FaSnapchat, FaTiktok } from "react-icons/fa"
import { FaXTwitter } from "react-icons/fa6"
import { useLanguage } from "@/components/language-provider"

export function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="bg-background border-t border-border text-foreground">
      <div className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Company Info */}
          <div className="space-y-4 xs:col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2">
              <span className="font-accent text-base sm:text-lg lg:text-xl font-bold tracking-wide text-primary">Shoe Club</span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-light max-w-sm">
              {t("aboutIntro")}
            </p>
            
            {/* Social Media Links */}
            <div className="space-y-3">
              <h4 className="text-xs sm:text-sm font-semibold text-foreground tracking-wide">{t("followUs")}</h4>
              <div className="flex flex-row gap-2 sm:gap-3 flex-wrap">
                <Link 
                  href="https://youtube.com/@store-108?si=x5MeLW42hAuenI4C" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-[#FF0000] hover:bg-[#CC0000] transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="YouTube"
                >
                  <FaYoutube className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </Link>
                
                <Link 
                  href="https://www.facebook.com/share/19bQjx4n5F/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-[#1877F2] hover:bg-[#1465D8] transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="Facebook"
                >
                  <FaFacebook className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </Link>
                
                <Link 
                  href="https://www.instagram.com/108.cl?igsh=aXM1b2NiNGE0bmhi" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90 transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="Instagram"
                >
                  <FaInstagram className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </Link>
                
                <Link 
                  href="https://www.snapchat.com/add/est.108?share_id=MfPCf_2KRcQ&locale=ar-SA" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-[#FFFC00] hover:bg-[#E6E300] transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="Snapchat"
                >
                  <FaSnapchat className="h-5 w-5 sm:h-6 sm:w-6 text-black" />
                </Link>
                
                <Link 
                  href="https://x.com/S7Yol?s=09" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-black hover:bg-gray-800 transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="X (Twitter)"
                >
                  <FaXTwitter className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </Link>
                
                <Link 
                  href="https://www.tiktok.com/@108.cl?_r=1&_t=ZS-91HXiRRdM8r" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 aspect-square rounded-full bg-black hover:bg-gray-800 transition-all duration-300 focus-ring min-h-[44px] min-w-[44px] touch-manipulation" 
                  aria-label="TikTok"
                >
                  <FaTiktok className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-accent text-sm sm:text-base font-semibold tracking-wide">{t("quickLinks")}</h3>
            <div className="space-y-2.5 sm:space-y-3">
              <Link href="/about" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("aboutUs")}
              </Link>
              <Link href="/contact" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("contact")}
              </Link>
              <Link href="/faq" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("faq")}
              </Link>
              <Link href="/shipping" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("shippingInfo")}
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="font-accent text-sm sm:text-base font-semibold tracking-wide">{t("categories")}</h3>
            <div className="space-y-2.5 sm:space-y-3">
              <Link href="/collections/slides-slippers" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">Slides & Slippers</Link>
              <Link href="/collections/loafers" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">Loafers</Link>
              <Link href="/collections/sneakers-joggers" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">Sneakers & Joggers</Link>
              <Link href="/collections/ankle-boots" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">Ankle Boots</Link>
              <Link href="/collections/pumps" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">Pumps</Link>
            </div>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="font-accent text-sm sm:text-base font-semibold tracking-wide">{t("customerService")}</h3>
            <div className="space-y-2.5 sm:space-y-3">
              <Link href="/returns" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("returnsExchanges")}
              </Link>
              <Link href="/privacy" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("privacyPolicy")}
              </Link>
              <Link href="/terms" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("termsOfService")}
              </Link>
              <Link href="/support" className="block text-xs sm:text-sm text-muted-foreground hover:text-primary hover-underline focus-ring rounded font-medium py-1 min-h-[32px] flex items-center touch-manipulation">
                {t("supportCenter")}
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-muted-foreground">
          <p className="text-xs sm:text-sm font-medium tracking-wide">&copy; 2025 Shoe Club. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
