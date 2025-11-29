// Demo-mode mock data used when DEMO_AUTH_ENABLED=true

export const demoCategories = [
  { id: 101, name: "Slides / Slippers", image: "/products/item6.jpg", description: "Casual comfort-first slides and slippers." },
  { id: 102, name: "Loafers", image: "/products/item7.jpg", description: "Timeless loafers for work and weekend." },
  { id: 103, name: "Pumps", image: "/products/shoe2.jpg", description: "Classic pumps to elevate any outfit." },
  { id: 104, name: "Court Shoes", image: "/products/shoe3.jpg", description: "Structured court shoes with refined lines." },
  { id: 105, name: "Ankle Boots", image: "/products/item3.jpg", description: "Season-ready ankle boots for any look." },
  { id: 106, name: "Sneakers / Joggers", image: "/products/item4.jpg", description: "Performance and lifestyle sneakers." },
  { id: 107, name: "Gents Shoes", image: "/products/item7.jpg", description: "Men's formal and casual footwear." },
  { id: 108, name: "Imported Heels", image: "/products/item6.jpg", description: "Premium imported heels selection." },
  { id: 109, name: "Ladies Bags", image: "/products/item5.jpg", description: "Curated handbag essentials." },
  { id: 110, name: "Export Leftover", image: "/products/item8.jpg", description: "Bargains from export leftover stock." },
  { id: 111, name: "Brands Leftovers", image: "/products/item8.jpg", description: "Clearance items from top brands." },
  { id: 112, name: "Bridal Heels", image: "/products/shoe5.jpg", description: "Elegant heels for your big day." },
  { id: 113, name: "Clearance", image: "/products/item8.jpg", description: "Last-chance items at deep discounts." },
]

export const demoProducts = [
  // Removed non-footwear apparel entries
  // Footwear sample products
  { id: 201, name: "Comfort Slide", description: "Soft-foam slide for daily wear.", price: 24.99, original_price: 29.99, category_id: 101, brand: "EaseWalk", images: JSON.stringify(["/products/shoe1.jpg","/products/shoe2.jpg","/products/item6.jpg"]), in_stock: 1, stock_quantity: 100, badge: "Popular", features: JSON.stringify(["Foam footbed","Water-friendly"]), specifications: JSON.stringify({ color: "Black", material: "EVA" }), updated_at: new Date().toISOString() },
  { id: 202, name: "Leather Loafer", description: "Genuine leather penny loafer.", price: 89.0, original_price: 109.0, category_id: 102, brand: "UrbanGent", images: JSON.stringify(["/products/shoe2.jpg","/products/shoe4.jpg","/products/item7.jpg"]), in_stock: 1, stock_quantity: 35, badge: "Best Seller", features: JSON.stringify(["Leather upper","Cushioned insole","Slip-on design"]), specifications: JSON.stringify({ color: "Brown", material: "Leather" }), updated_at: new Date().toISOString() },
  { id: 203, name: "Pointed Pump 85mm", description: "Classic pointed toe pump.", price: 119.0, original_price: 149.0, category_id: 103, brand: "Belle", images: JSON.stringify(["/products/shoe3.jpg","/products/shoe2.jpg"]), in_stock: 1, stock_quantity: 22, badge: "New", features: JSON.stringify(["Leather upper","8.5cm heel","Padded insole"]), specifications: JSON.stringify({ color: "Beige", heelHeight: "85mm" }), updated_at: new Date().toISOString() },
  { id: 204, name: "Court Shoe Block Heel", description: "Structured court shoe with block heel.", price: 99.0, original_price: 129.0, category_id: 104, brand: "ClassicLine", images: JSON.stringify(["/products/shoe4.jpg","/products/shoe3.jpg"]), in_stock: 1, stock_quantity: 20, badge: "Limited", features: JSON.stringify(["Block heel","Grip sole","Breathable lining"]), specifications: JSON.stringify({ color: "Navy", heelType: "Block" }), updated_at: new Date().toISOString() },
  { id: 205, name: "Suede Ankle Boot", description: "Mid-heel suede boot.", price: 139.0, original_price: null, category_id: 105, brand: "NorthWalk", images: JSON.stringify(["/products/shoe5.jpg","/products/shoe6.jpg","/products/item3.jpg"]), in_stock: 1, stock_quantity: 15, badge: "Featured", features: JSON.stringify(["Side zip","Rubber sole","Water-resistant coating"]), specifications: JSON.stringify({ color: "Charcoal", material: "Suede" }), updated_at: new Date().toISOString() },
  { id: 206, name: "Runner Sneaker", description: "Cushioned daily runner.", price: 79.99, original_price: 99.99, category_id: 106, brand: "RunTec", images: JSON.stringify(["/products/shoe6.jpg","/products/shoe1.jpg","/products/item4.jpg"]), in_stock: 1, stock_quantity: 60, badge: "Hot", features: JSON.stringify(["EVA midsole","Breathable mesh","Reflective details"]), specifications: JSON.stringify({ color: "White", material: "Mesh" }), updated_at: new Date().toISOString() },
  { id: 207, name: "Derby Dress Shoe", description: "Classic derby for gents.", price: 129.0, original_price: 159.0, category_id: 107, brand: "UrbanGent", images: JSON.stringify(["/products/shoe4.jpg","/products/shoe2.jpg","/products/item7.jpg"]), in_stock: 1, stock_quantity: 18, badge: "Classic", features: JSON.stringify(["Leather upper","Waxed laces","Stacked heel"]), specifications: JSON.stringify({ color: "Black", material: "Leather" }), updated_at: new Date().toISOString() },
  { id: 208, name: "Italian Imported Heel", description: "Premium imported stiletto.", price: 199.0, original_price: 249.0, category_id: 108, brand: "Prima", images: JSON.stringify(["/products/shoe3.jpg","/products/shoe2.jpg","/products/shoe5.jpg"]), in_stock: 1, stock_quantity: 10, badge: "Premium", features: JSON.stringify(["Leather lining","Stiletto","Hand-finished"]), specifications: JSON.stringify({ color: "Red", origin: "Italy" }), updated_at: new Date().toISOString() },
  { id: 209, name: "Bridal Crystal Heel", description: "Embellished bridal heel.", price: 159.0, original_price: 189.0, category_id: 112, brand: "Belle", images: JSON.stringify(["/products/shoe5.jpg","/products/shoe3.jpg","/products/shoe6.jpg"]), in_stock: 1, stock_quantity: 12, badge: "Bridal", features: JSON.stringify(["Crystal strap","Cushion footbed","Pearl accents"]), specifications: JSON.stringify({ color: "Ivory", embellishment: "Crystal" }), updated_at: new Date().toISOString() },
  { id: 210, name: "Clearance Jogger", description: "End-of-line jogger sneaker.", price: 49.0, original_price: 89.0, category_id: 113, brand: "RunTec", images: JSON.stringify(["/products/item4.jpg","/products/shoe6.jpg"]), in_stock: 1, stock_quantity: 25, badge: "Clearance", features: JSON.stringify(["Cushion midsole","Final Season"]), specifications: JSON.stringify({ color: "Grey" }), updated_at: new Date().toISOString() },
  { id: 211, name: "Handbag Mini Tote", description: "Compact ladies bag.", price: 69.0, original_price: 89.0, category_id: 109, brand: "Carry", images: JSON.stringify(["/products/item5.jpg","/products/item9.jpg"]), in_stock: 1, stock_quantity: 40, badge: "New", features: JSON.stringify(["Vegan leather","Detachable strap"]), specifications: JSON.stringify({ color: "Tan" }), updated_at: new Date().toISOString() },
  { id: 212, name: "Brand Leftover Pump", description: "Brand outlet pump.", price: 89.0, original_price: 139.0, category_id: 111, brand: "Outlet", images: JSON.stringify(["/products/shoe2.jpg","/products/shoe3.jpg"]), in_stock: 1, stock_quantity: 8, badge: "Outlet", features: JSON.stringify(["Great value","Last sizes"]), specifications: JSON.stringify({ color: "Black" }), updated_at: new Date().toISOString() },
]

export const demoCoupons = [
  { id: 1, code: "WELCOME10", description: "10% off first order", type: "percentage", value: 10, is_active: 1, updated_at: new Date().toISOString() },
  { id: 2, code: "FLAT50", description: "Flat $50 off over $500", type: "fixed", value: 50, min_order_amount: 500, is_active: 1, updated_at: new Date().toISOString() },
]
