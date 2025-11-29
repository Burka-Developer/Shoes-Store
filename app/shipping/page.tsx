export const dynamic = "force-static"

export default function ShippingPage() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Shipping Information</h1>
      <p className="text-muted-foreground mb-6">
        We offer fast and reliable shipping across KSA. Most orders ship within 1-2 business days.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-sm">
        <li>Standard delivery: 2-5 business days</li>
        <li>Express delivery: 1-2 business days (selected cities)</li>
        <li>Free shipping on qualifying orders</li>
      </ul>
    </main>
  )
}
