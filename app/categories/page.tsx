import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { headers } from "next/headers"

type Category = { id: number; name: string; description?: string | null; image?: string | null; count?: number }

async function getCategories(): Promise<Category[]> {
  const h = headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')
  const origin = `${proto}://${host}`
  const res = await fetch(`${origin}/api/categories`, { cache: 'no-store' })
  if (!res.ok) return []
  const data = await res.json()
  return Array.isArray(data.categories) ? data.categories : []
}

export default async function CategoriesPage() {
  const apiCategories = await getCategories()
  const byName = (name: string) => apiCategories.find(c => c.name?.toLowerCase() === name.toLowerCase())

  // Footwear-only imagery mapping
  const cards = [
    { id: 'slides-slippers', name: 'Slides & Slippers', description: 'Easy comfort footwear for daily wear', image: '/products/shoe4.jpg', count: undefined, subcategories: ['Slides','Slippers'] },
    { id: 'bridal-heels', name: 'Bridal Heels', description: 'Elegant heels crafted for special occasions', image: '/products/shoe5.jpg', count: undefined, subcategories: ['Classic','Embellished'] },
    { id: 'sneakers-joggers', name: 'Sneakers & Joggers', description: 'Performance and lifestyle sneakers', image: '/products/shoe2.jpg', count: undefined, subcategories: ['Running','Casual'] },
    { id: 'ladies-bags', name: 'Ladies Bags', description: 'Essential carry items complementing footwear', image: '/products/shoe6.jpg', count: undefined, subcategories: ['Tote','Crossbody'] },
    { id: 'footwear', name: 'All Footwear', description: 'Explore the full range from slides to heels', image: '/products/shoe1.jpg', count: undefined, subcategories: ['Slides','Sneakers','Heels'] },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-4">Shop by Category</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Explore our curated categories and find exactly what you're looking for.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {cards.map((category) => (
            <Link key={category.id} href={`/collections/${category.id}`}>
              <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer h-full rounded-xl overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    <Image
                      src={category.image || "/placeholder.svg"}
                      alt={`${category.name} category`}
                      width={400}
                      height={300}
                      className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {typeof category.count === 'number' && (
                      <Badge className="absolute top-3 right-3 sm:top-4 sm:right-4" variant="secondary">
                        {category.count} items
                      </Badge>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-semibold mb-1.5 sm:mb-2 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-muted-foreground mb-2 sm:mb-3 line-clamp-2 text-xs sm:text-sm">{category.description}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {category.subcategories.map((sub) => (
                        <Badge key={sub} variant="outline" className="text-[10px] sm:text-xs">
                          {sub}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}
