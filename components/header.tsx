"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, ShoppingCart, User, Heart, Search, X, Sun, Moon } from "lucide-react"
import { useCart } from "./cart-provider"
import { useWishlist } from "./wishlist-provider"
import { useLanguage } from "./language-provider"
import { useTheme } from "next-themes"
import { useIsMobile } from "../hooks/use-mobile"

function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { cart } = useCart()
  const { wishlist } = useWishlist()
  const { lang } = useLanguage()
  const { theme, setTheme } = useTheme()
  const isMobile = useIsMobile()

  const [scrolled] = useState(false) // Option A wants always transparent, no scroll change
  const [menuOpen, setMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    // we keep the header transparent always (Option A). Still keep this effect for future needs.
    return () => {}
  }, [])

  const links = [
    { href: "/", label: lang === "en" ? "Home" : "الرئيسية" },
    { href: "/products", label: lang === "en" ? "Shop" : "تسوق" },
    { href: "/about", label: lang === "en" ? "Our Story" : "قصتنا" },
    { href: "/faq", label: lang === "en" ? "Blog" : "مدونة" },
  ]

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) return setIsSearchOpen(false)
    // navigate to your site's search page with a query param
    router.push(`/search?q=${encodeURIComponent(q)}`)
    setIsSearchOpen(false)
  }

  return (
    <>
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`absolute top-0 left-0 w-full z-50 transition-colors bg-transparent`}
        aria-label="Main header"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between">
            {/* left: desktop nav */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`transition-colors ${pathname === l.href ? "text-black" : "text-black/80 hover:text-black"}`}>
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* center: brand */}
            <div className="flex-1 flex justify-center">
              <Link href="/" className="font-display text-lg tracking-wide uppercase text-black">
                {"shoe club"}
              </Link>
            </div>

            {/* right: actions */}
            <div className="flex items-center gap-5">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="text-black/80 hover:text-black"
                aria-label="Open search"
              >
                <Search className="h-5 w-5" />
              </button>

              <Link href="/profile" className="text-black/80 hover:text-black">
                <User className="h-5 w-5" />
              </Link>

              <Link href="/wishlist" className="relative text-black/80 hover:text-black">
                <Heart className="h-5 w-5" />
                {wishlist?.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-[10px] text-white rounded-full px-1 leading-none">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative text-black/80 hover:text-black">
                <ShoppingCart className="h-5 w-5" />
                {cart?.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-[10px] text-white rounded-full px-1 leading-none">
                    {cart.length}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="md:hidden text-black/80 hover:text-black"
                aria-label="Toggle menu"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* mobile menu */}
        {menuOpen && isMobile && (
          <nav className="md:hidden px-6 pb-6">
            <div className="flex flex-col gap-4 text-base font-medium">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`transition-colors ${pathname === l.href ? "text-black" : "text-black/80 hover:text-black"}`}>
                  {l.label}
                </Link>
              ))}

              {/* Social icons */}
              <div className="pt-3 border-t border-black/10 flex flex-row gap-3">
                <SocialLink href="https://youtube.com" ariaLabel="YouTube">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M23.5 6.2a3 3 0 0 0-2.11-2.12C19.8 3.5 12 3.5 12 3.5s-7.8 0-9.39.58A3 3 0 0 0 .5 6.2 31.78 31.78 0 0 0 0 12a31.78 31.78 0 0 0 .5 5.8 3 3 0 0 0 2.11 2.12C4.2 20.5 12 20.5 12 20.5s7.8 0 9.39-.58A3 3 0 0 0 23.5 17.8 31.78 31.78 0 0 0 24 12a31.78 31.78 0 0 0-.5-5.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
                  </svg>
                </SocialLink>
                <SocialLink href="https://facebook.com" ariaLabel="Facebook">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M22 12a10 10 0 1 0-11.5 9.9v-7H8.9v-3h1.6V9.1c0-1.6 1-2.5 2.5-2.5.7 0 1.4.1 1.4.1v1.6h-.8c-.8 0-1 .5-1 1v1.2h1.7l-.3 3h-1.4v7A10 10 0 0 0 22 12z" />
                  </svg>
                </SocialLink>
                <SocialLink href="https://instagram.com" ariaLabel="Instagram">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 6.5A4.5 4.5 0 1 0 16.5 13 4.5 4.5 0 0 0 12 8.5zm5.2-3.7a1.2 1.2 0 1 0 1.2 1.2 1.2 1.2 0 0 0-1.2-1.2z" />
                  </svg>
                </SocialLink>
              </div>
            </div>
          </nav>
        )}
      </motion.header>

      {/* Search overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start pt-24 px-4"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              className="w-full max-w-2xl mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={lang === "en" ? "Search products, collections..." : "ابحث"}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full h-14 pl-12 pr-28 rounded-2xl bg-white/95 text-black placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-base min-h-[44px]"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl h-10 px-4 bg-primary text-white font-semibold"
                >
                  {lang === "en" ? "Search" : "بحث"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export { Header }
export default Header


/* --- Small helper components (kept inside file for portability) --- */

function SocialLink({ href, children, ariaLabel }: { href: string; children: React.ReactNode; ariaLabel?: string }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className="shrink-0 flex items-center justify-center w-10 h-10 aspect-square rounded-full bg-black/5 hover:bg-black/10 transition-all">
      <span className="w-4 h-4 text-black">{children}</span>
    </Link>
  )
}
