"use client"

import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import Image from "next/image"
import { useLanguage } from "@/components/language-provider"
import { motion } from "framer-motion"
import useSWR from "swr"

type Category = { id: number; name: string; description?: string | null; image?: string | null }

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function toSlug(name: string): string {
  const base = name.toLowerCase()
  return base
    .replace(/&/g, 'and')
    .replace(/\//g, ' ') // replace slashes with space
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function Categories() {
  const { t } = useLanguage()
  const { data } = useSWR<{ categories: Category[] }>("/api/categories", fetcher)
  // Home page: keep it simple – show only the first 4 categories
  const categories = (data?.categories || []).slice(0, 4)

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-muted/50">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mb-6 sm:mb-8 flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
          <div className="text-center md:text-left">
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3 tracking-tight">Shop by Category</h2>
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground max-w-2xl mx-auto md:mx-0 font-light leading-relaxed px-4 md:px-0">
              Shoe Club highlights essential footwear lines and accessory staples – explore our curated range.
            </p>
          </div>
          <div className="text-center md:text-right">
            <Link href="/categories" className="text-xs sm:text-sm font-medium hover:underline touch-manipulation inline-flex items-center gap-1 min-h-[32px]">
              Explore more →
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category, i) => (
            <motion.div key={category.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link href={`/collections/${toSlug(category.name)}`} className="block focus-ring rounded-xl touch-manipulation">
                <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer rounded-xl h-full">
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="relative mb-3 sm:mb-4 overflow-hidden rounded-lg aspect-square">
                      {category.image?.startsWith("/") ? (
                        <Image src={category.image} alt={category.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw" />
                      ) : category.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
                      ) : (
                        <Image src="/products/shoe2.jpg" alt={category.name} fill className="object-cover" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw" />
                      )}
                    </div>
                    <h3 className="font-accent text-sm sm:text-base md:text-lg font-semibold mb-1 hover-underline inline-block tracking-wide line-clamp-2">{category.name}</h3>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
