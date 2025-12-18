import { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { Reviews } from '../components/Reviews';
import { sendSupportMessage } from '../api';

export function HomePage({
  highlightProduct,
  filteredProducts,
  loadingProducts,
  error,
  handleAddToCart,
  handleBuyNow,
  API_BASE,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  products,
  catalogOnly = false,
}) {
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    orderId: '',
    message: '',
  });
  const [supportStatus, setSupportStatus] = useState('');

  const submitSupport = async () => {
    setSupportStatus('');
    if (!supportForm.name || !supportForm.email || !supportForm.message) {
      setSupportStatus('Please fill name, email, and message.');
      return;
    }
    try {
      await sendSupportMessage(supportForm);
      setSupportStatus('Message sent. Our team will reply soon.');
      setSupportForm({ name: '', email: '', orderId: '', message: '' });
    } catch (err) {
      setSupportStatus('Unable to send message. Please try again.');
    }
  };

  const catalogSection = (
    <section
      id="catalog"
      className="space-y-5 rounded-3xl border border-ink/10 bg-[#e5e7eb] p-6 md:p-8 shadow-[0_30px_60px_rgba(6,18,40,0.25)] text-ink"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-ink/60">Catalog</p>
          <h2 className="font-display text-3xl">Men&apos;s Catalog</h2>
          <span className="text-sm text-ink/70">Men&apos;s clothing and watches only. Live updates.</span>
        </div>
        <div className="flex gap-3 items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search styles or offers"
            className="rounded-full border border-ink/15 px-4 py-2 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-ink/40 text-sm shadow-sm"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-ink/15 px-3 py-2 bg-white text-ink text-sm shadow-sm"
          >
            <option value="all">All</option>
            <option value="clothing">Clothing</option>
            <option value="watch">Watches</option>
          </select>
        </div>
      </div>
      {error && <p className="text-sm text-coral">{error}</p>}
      {loadingProducts ? (
        <p className="text-sm text-white/70">Loading looks...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAdd={handleAddToCart}
              onBuy={handleBuyNow}
              assetBase={API_BASE}
            />
          ))}
          {!filteredProducts.length && <p className="text-sm text-white/70">No products match your search.</p>}
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1533] via-[#0d1f4c] to-[#0b1533]">
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-12 text-white">
      {!catalogOnly && (
        <section className="gradient-hero rounded-3xl p-8 lg:p-12 flex flex-col lg:flex-row gap-10 items-center">
        <div className="flex-1 space-y-5">
          <p className="pill">Islandwide community | 5k+ shoppers</p>
          <h1 className="font-display text-4xl lg:text-5xl leading-tight text-ink">
            Men&apos;s clothing & watches, fresh drops, bank transfer or card checkout.
          </h1>
          <p className="text-ink/70 max-w-xl">
            Browse the catalog, choose your size, and place an order. Choose bank transfer or card payment with your
            order ID. Courier delivery after payment confirmation.
          </p>
          <div className="flex items-center gap-4">
            <div className="pill">Courier delivery</div>
            <div className="pill">Live product updates</div>
            <div className="pill">Secure card payments</div>
          </div>
        </div>
        <div className="flex-1 card-glow rounded-2xl p-4 w-full">
          <div className="relative rounded-xl overflow-hidden bg-mist aspect-[4/5]">
            <img src="/home-hero.jpg" alt="Store showcase" className="w-full h-full object-cover" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="font-display text-lg">Seasonal showcase</p>
              <p className="text-sm text-ink/60">Browse the catalog for live products</p>
            </div>
            <span className="pill">Catalog below</span>
          </div>
        </div>
      </section>
      )}

      {catalogSection}

      <section className="grid md:grid-cols-2 gap-6">
        <Reviews products={products} />
        <div className="card-glow rounded-2xl p-6 space-y-4">
          <p className="pill">About Profitable Shopping</p>
          <h3 className="font-display text-xl">Why choose us</h3>
          <div className="text-ink/80 leading-relaxed space-y-2">
            <p>
              We focus only on men&apos;s clothing and watches, keep prices lean by selling online, and deliver via
              courier after payment confirmation. Choose bank transfer or secure card payment with clear instructions
              provided in your order.
            </p>
            <div className="rounded-xl bg-white border border-mist p-4 text-sm space-y-1">
              <p className="font-semibold mb-2">How we keep it reliable</p>
              <ul className="list-disc list-inside space-y-1 text-ink/70">
                <li>Bank transfer or card payment; details are shared with your order ID.</li>
                <li>Courier delivery nationwide after your payment slip is verified.</li>
                <li>Ask sizing questions in chat before checkout to avoid exchanges.</li>
                <li>Size exchanges accepted within 3 days when items stay unworn.</li>
                <li>Refunds go back to the same bank channel after inspection.</li>
              </ul>
              <p className="mt-2 text-ink/70">Need help? Use the Store Assistant chat for quick replies.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="story" className="grid md:grid-cols-2 gap-6">
        <div className="card-glow rounded-2xl p-6 space-y-3">
          <p className="pill">Our story</p>
          <h3 className="font-display text-xl">Built for modern menswear shoppers</h3>
          <p className="text-ink/70">
            Profitable Shopping started as a small online collection for men who want clean fits, reliable sizing,
            and fair pricing. Today we focus on curated drops, consistent quality checks, and quick support through
            our Store Assistant.
          </p>
          <p className="text-ink/70">
            We partner with trusted suppliers and only list items we can deliver fast across Sri Lanka.
          </p>
        </div>
        <div className="card-glow rounded-2xl p-6 space-y-3">
          <p className="pill">Newsletter</p>
          <h3 className="font-display text-xl">Get drop alerts</h3>
          <p className="text-ink/70">
            Subscribe for new arrivals, restocks, and limited price drops.
          </p>
          <form className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              placeholder="Email address"
              className="flex-1 rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            />
            <button
              type="button"
              className="rounded-full px-5 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition"
            >
              Subscribe
            </button>
          </form>
          <p className="text-xs text-ink/60">No spam. Unsubscribe anytime.</p>
        </div>
      </section>

      <section id="shipping" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">Shipping & delivery</p>
        <h3 className="font-display text-xl">Fast, islandwide delivery</h3>
        <ul className="list-disc list-inside space-y-1 text-ink/70 text-sm">
          <li>Orders are processed within 1 to 2 business days.</li>
          <li>Delivery usually takes 2 to 5 business days depending on your location.</li>
          <li>Shipping fees are shown at checkout or confirmed by our team if required.</li>
          <li>We will notify you if there are any delays or stock issues.</li>
        </ul>
      </section>

      <section id="returns" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">Returns & refunds</p>
        <h3 className="font-display text-xl">Simple exchange policy</h3>
        <ul className="list-disc list-inside space-y-1 text-ink/70 text-sm">
          <li>Size exchanges are accepted within 3 days of delivery for unworn items.</li>
          <li>Items must be unused, unwashed, and in original condition.</li>
          <li>Refunds are issued to the original payment method after inspection.</li>
          <li>Shipping fees are non-refundable unless the item is defective.</li>
        </ul>
      </section>

      <section id="privacy" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">Privacy policy</p>
        <h3 className="font-display text-xl">Your data stays protected</h3>
        <p className="text-ink/70 text-sm">
          We collect your name, email, phone number, and address to process orders and provide support. We do not sell
          your information. Card payments are processed securely by PayHere, and we do not store card details.
        </p>
        <p className="text-ink/70 text-sm">
          You can request data updates or deletion by contacting our support team.
        </p>
      </section>

      <section id="terms" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">Terms & conditions</p>
        <h3 className="font-display text-xl">Clear buying terms</h3>
        <p className="text-ink/70 text-sm">
          Prices and availability may change without notice. Orders are confirmed only after payment or verification,
          and items are subject to stock availability. Misuse, fraud, or abusive behavior may result in order
          cancellation.
        </p>
      </section>

      <section id="faq" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">FAQ</p>
        <h3 className="font-display text-xl">Common questions</h3>
        <div className="space-y-2 text-sm text-ink/70">
          <details className="rounded-xl border border-mist bg-white p-3">
            <summary className="font-semibold cursor-pointer">How do I choose the right size?</summary>
            <p className="mt-2">Select a color and size on each product card. Ask the Store Assistant if you need help.</p>
          </details>
          <details className="rounded-xl border border-mist bg-white p-3">
            <summary className="font-semibold cursor-pointer">Can I pay by card?</summary>
            <p className="mt-2">Yes. Choose Card payment at checkout and complete the payment via PayHere.</p>
          </details>
          <details className="rounded-xl border border-mist bg-white p-3">
            <summary className="font-semibold cursor-pointer">How do I upload a bank slip?</summary>
            <p className="mt-2">Create an order, select Bank transfer, and upload the slip in the checkout panel.</p>
          </details>
          <details className="rounded-xl border border-mist bg-white p-3">
            <summary className="font-semibold cursor-pointer">How long does delivery take?</summary>
            <p className="mt-2">Most deliveries arrive within 2 to 5 business days after payment confirmation.</p>
          </details>
        </div>
      </section>

      <section id="support" className="card-glow rounded-2xl p-6 space-y-3">
        <p className="pill">Support</p>
        <h3 className="font-display text-xl">Contact us</h3>
        <p className="text-ink/70 text-sm">
          Need help with an order? Send us a message and our team will reply as soon as possible.
        </p>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <input
            type="text"
            placeholder="Full name"
            value={supportForm.name}
            onChange={(e) => setSupportForm((p) => ({ ...p, name: e.target.value }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
          />
          <input
            type="email"
            placeholder="Email address"
            value={supportForm.email}
            onChange={(e) => setSupportForm((p) => ({ ...p, email: e.target.value }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
          />
          <input
            type="text"
            placeholder="Order ID (optional)"
            value={supportForm.orderId}
            onChange={(e) => setSupportForm((p) => ({ ...p, orderId: e.target.value }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua md:col-span-2"
          />
          <textarea
            placeholder="How can we help?"
            value={supportForm.message}
            onChange={(e) => setSupportForm((p) => ({ ...p, message: e.target.value }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua min-h-[120px] md:col-span-2"
          />
          <button
            type="button"
            onClick={submitSupport}
            className="rounded-full px-6 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition md:col-span-2 w-fit"
          >
            Send message
          </button>
        </form>
        {supportStatus && <p className="text-sm text-mist">{supportStatus}</p>}
      </section>
    </main>
    </div>
  );
}
