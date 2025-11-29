"use client"

import { useMemo, useState, Suspense } from "react"
import { useSearchParams, useParams } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductGrid } from "@/components/product-grid"
import { ProductFilters } from "@/components/product-filters"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Filter } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/components/language-provider"

const ALLOWED: Record<string, { category?: string; title: string; desc: string }> = {
  all: { title: "All Products", desc: "Browse all products across our collections." },
  accessories: { category: "accessories", title: "Accessories", desc: "Designer bags, scarves, perfumes and more." },
  "gym-wear": { category: "gym wear", title: "Gym Wear", desc: "Activewear for performance and style." },
  hoodies: { category: "hoodies", title: "Hoodies", desc: "Comfortable, stylish hoodies for every day." },
  "wedding-clothes": { category: "wedding clothes", title: "Wedding Clothes", desc: "Elegant wedding dresses and occasion wear." },
  abayas: { category: "abayas", title: "Abayas", desc: "Luxury abayas with modern silhouettes." },
  underwear: { category: "underwear", title: "Underwear", desc: "Essential comfort basics." },
  // New footwear collection aggregation slug (virtual grouping)
  shoes: { title: "Shoes & Footwear", desc: "Explore our full footwear range from slides to bridal heels." },
  "slides-slippers": { category: "slides / slippers", title: "Slides / Slippers", desc: "Comfort-first casual slide collection." },
  loafers: { category: "loafers", title: "Loafers", desc: "Timeless loafers for everyday elegance." },
  pumps: { category: "pumps", title: "Pumps", desc: "Classic pumps elevating any outfit." },
  "court-shoes": { category: "court shoes", title: "Court Shoes", desc: "Structured court shoes for refined style." },
  "ankle-boots": { category: "ankle boots", title: "Ankle Boots", desc: "Season-ready ankle boots collection." },
  "sneakers-jogger": { category: "sneakers / jogger", title: "Sneakers / Jogger", desc: "Performance and lifestyle sneakers." },
  "gents-shoes": { category: "gents shoes", title: "Gents Shoes", desc: "Men's formal and casual footwear." },
  "imported-heels": { category: "imported heels", title: "Imported Heels", desc: "Premium imported heels selection." },
  "ladies-bags": { category: "ladies bags", title: "Ladies Bags", desc: "Curated handbag essentials." },
  "export-leftover": { category: "export leftover", title: "Export Leftover", desc: "Leftover export stock bargains." },
  "brands-leftovers": { category: "brands leftovers", title: "Brands Leftovers", desc: "Clearance from top brands." },
  "bridal-heels": { category: "bridal heels", title: "Bridal Heels", desc: "Elegant bridal heel designs." },
  "clearance-sales-articles": { category: "clearance sales articles", title: "Clearance Sales Articles", desc: "Last-chance clearance items." },
}

function CollectionPageInner() {
  const params = useParams()
  const slug = String(params?.slug || "").toLowerCase()
  const meta = ALLOWED[slug]
  const searchParams = useSearchParams()
  const searchQueryParam = searchParams?.get("search") || ""
  const { t } = useLanguage()

  // Helper to align with ProductGrid's category normalization
  const slugify = (s: string) => s.toLowerCase().trim().replace(/&/g, "and").replace(/[\s_/]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/--+/g, "-").replace(/^-+|-+$/g, "")

  const footwearSet = [
    "slides / slippers","loafers","pumps","court shoes","ankle boots","sneakers / jogger","gents shoes","imported heels","bridal heels"
  ]
  const [filters, setFilters] = useState({
    categories: meta?.category ? [slugify(meta.category)] : (slug === 'shoes' ? footwearSet.map(slugify) : []),
    brands: [] as string[],
    priceRange: [0, 1000] as number[],
    rating: [0] as number[],
  })
  const [sortBy, setSortBy] = useState("featured")

  const searchQuery = useMemo(() => searchQueryParam, [searchQueryParam])

  if (!meta) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-2">Collection not found</h1>
          <p className="text-muted-foreground">Please use the navigation to browse available categories.</p>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
  <div className="mb-4 flex items-center justify-between">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">{t("home")}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href={`/collections/${slug}`}>
                  {meta.title}
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Mobile Filters Button */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-full">
                  <Filter className="h-4 w-4 mr-2" /> {t("filters")}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-sm p-0">
                <div className="p-4 border-b">
                  <SheetHeader>
                    <SheetTitle>{t("filters")}</SheetTitle>
                  </SheetHeader>
                </div>
                <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-5rem)]">
                  {/* Sorting (mobile) */}
                  <div>
                    <p className="text-sm font-medium mb-2">{t("sortBy")}</p>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-full rounded-xl">
                        <SelectValue placeholder={t("sortBy")} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="featured">{t("featured")}</SelectItem>
                        <SelectItem value="price-low">{t("priceLowToHigh")}</SelectItem>
                        <SelectItem value="price-high">{t("priceHighToLow")}</SelectItem>
                        <SelectItem value="newest">{t("newest")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <ProductFilters onFiltersChange={(f) => setFilters({ ...f, categories: meta?.category ? [slugify(meta.category)] : f.categories })} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <h1 className="text-3xl font-bold mb-2">{meta.title}</h1>
        <p className="text-muted-foreground mb-6">{meta.desc}</p>
        <Separator className="mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="hidden lg:block lg:col-span-1">
            <ProductFilters
              onFiltersChange={(f) => setFilters({ ...f, categories: meta?.category ? [slugify(meta.category)] : f.categories })}
            />
          </aside>
          <section className="lg:col-span-3">
            <ProductGrid filters={filters} searchQuery={searchQuery} sortBy={sortBy} onSortChange={setSortBy} />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function CollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading collection...</div>}>
      <CollectionPageInner />
    </Suspense>
  )
}


