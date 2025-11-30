"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react"
import { useLanguage } from "./language-provider"

export function HeroSection() {
  const { lang } = useLanguage()
  const lines = ["STEP INTO", "YOUR BEST", "STYLE"]
  return (
    <section className="relative w-full bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[90vh] lg:min-h-[100dvh]">
        {/* Left half: background image with large heading */}
        <div className="relative h-[60vh] lg:h-auto">
          <Image src="/products/shoe2.jpg" alt="Feature footwear" fill priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/50 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="px-6 sm:px-10 lg:px-14">
              <h1 className="font-display text-white leading-tight drop-shadow-xl text-4xl sm:text-5xl lg:text-7xl xl:text-8xl font-bold tracking-tight">
                <span className="block">{lines[0]}</span>
                <span className="block">{lines[1]}</span>
                <span className="block">{lines[2]}</span>
              </h1>
              <p className="mt-4 text-white/90 text-sm sm:text-base font-medium">Shop with Shoe Club</p>
            </div>
          </div>
        </div>

        {/* Right half: background image with CTA */}
        <div className="relative h-[60vh] lg:h-auto">
          <Image src="/products/shoe1.jpg" alt="Premium footwear" fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-bl from-white/40 to-transparent dark:from-black/30" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Link href="/products" className="inline-flex items-center gap-2 bg-white text-foreground px-5 py-3 rounded-md shadow-md hover:shadow-lg transition touch-manipulation">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-wide">Shop Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
