import type { MetadataRoute } from 'next'
import { demoProducts, demoCategories } from '@/lib/demo-data'

// Basic dynamic sitemap using demo products/categories when in demo mode.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com').replace(/\/$/, '')
  const staticPaths = ['','/about','/contact','/faq','/privacy','/terms','/categories','/products'].map(p => ({ url: `${base}${p || '/'}`, lastModified: new Date() }))
  const dynamic: MetadataRoute.Sitemap = []
  // Include categories
  for (const c of demoCategories.slice(0, 50)) {
    const slug = c.name.toLowerCase().replace(/\s+/g, '-').replace(/\/+/, '-')
    dynamic.push({ url: `${base}/categories/${slug}`, lastModified: new Date() })
  }
  // Include product detail pages (IDs)
  for (const p of demoProducts.slice(0, 100)) {
    dynamic.push({ url: `${base}/products/${p.id}`, lastModified: new Date() })
  }
  return [...staticPaths, ...dynamic]
}
