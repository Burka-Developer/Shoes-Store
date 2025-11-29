"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import useSWR from "swr"
import { Star, ShoppingCart, ShoppingBag, Users, Heart, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/components/language-provider"
import { useCart } from "@/components/cart-provider"

// simple fetcher
const fetcher = (url: string) => fetch(url).then(r => r.json())

type Category = { id: number; name: string; description?: string | null; image?: string | null }

type P = { id:number; name:string; price:number; original_price?:number|null; images?:string[]; badge?:string|null; in_stock?:number; category_id?:number }

export function HomeMobile() {
  const { t, lang } = useLanguage()
  const { addItem } = useCart()
  const { data: catData } = useSWR<{ categories: Category[] }>("/api/categories", fetcher)
  const { data: prodData } = useSWR<{ products: P[] }>("/api/products", fetcher)

  const categories = useMemo(() => (catData?.categories || []).slice(0,8), [catData])
  const products = useMemo(() => (prodData?.products || []).slice(0,20), [prodData])

  const [activeCategory, setActiveCategory] = useState<number | null>(null)

  const filtered = activeCategory ? products.filter(p => p.category_id === activeCategory) : products

  const handleAdd = (p: P) => {
    addItem({ id: p.id, name: p.name, price: p.price, image: p.images?.[0] ?? "/products/shoe1.jpg" })
  }

  return (
    <div className="md:hidden w-full">
      {/* Mobile Hero: keep original heading; image fills hero box */}
      <div className="px-4 pt-4">
        <section className="relative w-full overflow-hidden rounded-3xl border border-border/60 shadow-sm">
          <div className="relative w-full aspect-[3/4] sm:aspect-[4/5]">
            <Image
              src="/products/shoe3.jpg"
              alt="Footwear hero"
              fill
              priority
              sizes="(max-width: 480px) 100vw, (max-width: 768px) 80vw, 50vw"
              className="object-cover"
            />
            {/* subtle overlay for legibility without changing color scheme */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              {(() => {
                const lines = lang === "ar" ? ["الأناقة تليق", "مع", "شخصيتك"] : ["STYLE GOES", "WITH YOUR", "PERSONALITY"]
                return (
                  <>
                    <h1 className="font-display font-semibold leading-tight text-white drop-shadow-lg max-w-[16ch] text-2xl xs:text-3xl sm:text-4xl">
                      <span className="block">{lines[0]}</span>
                      <span className="block">{lines[1]}</span>
                      <span className="block">{lines[2]}</span>
                    </h1>
                    <p className="mt-3 text-white/95 text-xs font-medium">108</p>
                  </>
                )
              })()}
            </div>
          </div>
        </section>
      </div>

      {/* Category Pills */}
      <div className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-semibold">{t("shopByCategory")}</h3>
          <Link href="/categories" className="text-xs text-muted-foreground hover:underline">{lang === "ar" ? "المزيد" : "View all"}</Link>
        </div>
        <div className="overflow-x-auto -mx-4 px-4 pb-1">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium transition-colors border ${activeCategory===null?"bg-primary text-white border-primary":"bg-background text-foreground"}`}
            >{lang === "ar" ? "الكل" : "All"}</button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium transition-colors border ${activeCategory===c.id?"bg-primary text-white border-primary":"bg-background text-foreground"}`}
              >{c.name}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Category Links grid under pills (use backend images) */}
      <div className="mt-3 px-4 grid grid-cols-3 gap-2">
        {(() => {
          const byName = (name: string) => categories.find(c => c.name?.toLowerCase() === name.toLowerCase())
          const footwearImage = (
            byName("Sneakers / Jogger")?.image ||
            byName("Slides / Slippers")?.image ||
            byName("Gents Shoes")?.image ||
            "/products/shoe6.jpg"
          )
          const items = [
            { slug: "slides-slippers", label: t("underwear"), image: "/products/shoe4.jpg" },
            { slug: "bridal-heels", label: t("wedding"), image: "/products/shoe5.jpg" },
            { slug: "sneakers-joggers", label: t("gym"), image: "/products/shoe2.jpg" },
            { slug: "ladies-bags", label: t("accessories"), image: "/products/shoe6.jpg" },
            { slug: "footwear", label: t("footwear"), image: "/products/shoe1.jpg" },
            { slug: "all", label: t("allProducts"), image: "/products/shoe3.jpg" },
          ]
          return items.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="relative block rounded-xl overflow-hidden border border-border/60 bg-muted">
              <div className="relative w-full aspect-[4/3]">
                <Image src={c.image} alt={c.label} fill className="object-cover" />
                <div className="absolute inset-0 bg-black/20" />
                <span className="absolute inset-x-1 bottom-1 text-[11px] font-semibold text-white text-center line-clamp-1 drop-shadow">{c.label}</span>
              </div>
            </Link>
          ))
        })()}
      </div>

      {/* Products Grid */}
      <div className="mt-6 px-4 grid grid-cols-2 gap-3">
        {filtered.map(p => (
          <Card key={p.id} className="rounded-2xl overflow-hidden group bg-white dark:bg-gray-900 border border-border/60 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-0">
              <div className="relative w-full aspect-square bg-muted overflow-hidden">
                {p.images?.[0] && (
                  <Image src={p.images[0]} alt={p.name} fill sizes="50vw" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                )}
                {p.badge && <Badge className="absolute top-2 left-2" variant="secondary">{p.badge}</Badge>}
              </div>
              <div className="p-3">
                <h3 className="text-xs font-medium line-clamp-2 mb-1 tracking-wide">{p.name}</h3>
                <div className="flex items-center mb-1">
                  {[...Array(5)].map((_,i)=>(<Star key={i} className={`h-3 w-3 ${i<4?"text-yellow-400 fill-current":"text-gray-300"}`} />))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold">{p.price} SAR</span>
                  {p.original_price && p.original_price > p.price && (
                    <span className="text-[11px] line-through text-muted-foreground">{p.original_price} SAR</span>
                  )}
                </div>
                <Button size="sm" disabled={p.in_stock===0} onClick={()=>handleAdd(p)} className="mt-2 w-full h-8 text-[11px] font-medium rounded-full">
                  <ShoppingCart className="h-3.5 w-3.5 mr-1" /> {p.in_stock===0? t("outOfStock") : t("addToCart")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Minimal CTA banner - cleaned layout */}
      <motion.div
        initial={{opacity:0,y:20}}
        whileInView={{opacity:1,y:0}}
        viewport={{once:true}}
        className="mt-10 mx-4 rounded-2xl bg-card border border-border p-4 flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold mb-1 tracking-wide">108</p>
          <p className="text-sm font-medium leading-snug text-foreground truncate">
            {lang === "ar" ? "اكتشف المجموعة الكاملة الآن" : "Explore full collection now"}
          </p>
        </div>
        <Button asChild size="sm" className="rounded-full px-4 h-9">
          <Link href="/products">{t("viewAllProducts")}</Link>
        </Button>
      </motion.div>

      {/* Mini About 108 section (mobile-only) */}
      <section className="mt-6 px-4">
        <div className="text-center mb-4">
          <span className="inline-block font-accent text-xs font-semibold text-accent mb-1 tracking-widest">{t("about108")}</span>
          <h3 className="font-display text-lg font-bold mb-2">{t("luxuryFashionRedefined")}</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">{t("aboutIntro")}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[{
            icon: ShoppingBag,
            title: t("premiumQuality"),
            desc: t("premiumQualityDesc"),
          },{
            icon: Users,
            title: t("customerFirst"),
            desc: t("customerFirstDesc"),
          },{
            icon: Heart,
            title: t("styleElegance"),
            desc: t("styleEleganceDesc"),
          },{
            icon: Zap,
            title: t("fastDelivery"),
            desc: t("fastDeliveryDesc"),
          }].map((f, i) => {
            const Icon = f.icon
            return (
              <div key={i} className="p-3 rounded-xl bg-card border border-border/60">
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-accent/10">
                    <Icon className="h-4 w-4 text-accent" />
                  </span>
                  <h4 className="text-sm font-semibold line-clamp-1">{f.title}</h4>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Spacer for end of page */}
      <div className="mb-16" />
    </div>
  )
}
