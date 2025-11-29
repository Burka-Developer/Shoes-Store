export const dynamic = "force-static"

export default function ReturnsPage() {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold mb-4">Returns & Exchanges</h1>
      <p className="text-muted-foreground mb-6">
        We want you to love your purchase. If something isn’t right, you can request a return or exchange within 7 days of delivery.
      </p>
      <section className="space-y-4">
        <div>
          <h2 className="font-medium">Eligibility</h2>
          <ul className="list-disc ml-5 text-sm text-muted-foreground">
            <li>Items must be unused, with tags, and in original packaging.</li>
            <li>Final sale and hygiene-sensitive items may be non-returnable.</li>
          </ul>
        </div>
        <div>
          <h2 className="font-medium">How to Request</h2>
          <ol className="list-decimal ml-5 text-sm text-muted-foreground">
            <li>Contact support via the Contact page or WhatsApp.</li>
            <li>Provide order number and reason for return.</li>
            <li>We’ll share pickup or drop-off instructions.</li>
          </ol>
        </div>
        <div>
          <h2 className="font-medium">Refunds</h2>
          <p className="text-sm text-muted-foreground">
            Refunds are issued to your original payment method once the item is received and inspected. Processing can take 5–10 business days depending on your bank.
          </p>
        </div>
      </section>
    </main>
  )
}
