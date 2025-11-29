export default function PrivacyPage() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Shoe Club Privacy Policy</h1>
      <p className="text-muted-foreground mb-6">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose prose-neutral dark:prose-invert max-w-none">
        <p>
          Shoe Club values your privacy. This policy describes how we collect, use, and protect your information when
          you use our website and services. By continuing to use Shoe Club, you agree to this policy.
        </p>
        <h2>Information We Collect</h2>
        <ul>
          <li>Account details (name, email, phone)</li>
          <li>Order and payment details</li>
          <li>Shipping addresses</li>
          <li>Device and usage data (cookies, IP address, browser)</li>
          <li>Preferences (wishlist, saved items, reviews)</li>
        </ul>
        <h2>How We Use Information</h2>
        <ul>
          <li>Process orders, payments, and deliveries</li>
          <li>Provide customer support and resolve issues</li>
          <li>Improve our footwear catalog and user experience</li>
          <li>Send transactional notifications (order updates, receipts)</li>
          <li>Prevent fraud and ensure platform security</li>
        </ul>
        <h2>Data Sharing</h2>
        <p>
          We share data only with trusted providers necessary to operate Shoe Club (payment processors, shipping
          partners, and communications tools). We do not sell personal data.
        </p>
        <h2>Retention & Security</h2>
        <p>
          We retain necessary records to meet legal and operational needs and secure data using industry-standard
          practices. You may request deletion of your account data where applicable.
        </p>
        <h2>Your Rights</h2>
        <ul>
          <li>Access, update, or delete your account information</li>
          <li>Opt out of non-essential communications</li>
          <li>Request details about data processing</li>
        </ul>
        <h2>Contact</h2>
        <p>
          For privacy questions, email <a href="mailto:privacy@shoeclub.com">privacy@shoeclub.com</a> or
          <a href="mailto:support@shoeclub.com">support@shoeclub.com</a>.
        </p>
      </div>
    </main>
  )
}
