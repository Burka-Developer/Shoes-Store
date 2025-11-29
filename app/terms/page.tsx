export default function TermsPage() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Terms & Conditions</h1>
      <p className="text-muted-foreground mb-6">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose prose-neutral dark:prose-invert max-w-none">
        <p>These Terms govern your use of our e-commerce website. By accessing or purchasing you agree to them.</p>
        <h2>Use of Site</h2>
        <p>You agree not to misuse the site or attempt unauthorized access.</p>
        <h2>Orders</h2>
        <p>All orders are subject to availability and acceptance. Prices may change without notice.</p>
        <h2>Returns</h2>
        <p>We offer a 30-day return window on eligible products in original condition.</p>
        <h2>Liability</h2>
        <p>We are not liable for indirect or consequential damages arising from use of the site.</p>
        <h2>Changes</h2>
        <p>We may update these Terms periodically. Continued use indicates acceptance.</p>
      </div>
    </main>
  )
}
