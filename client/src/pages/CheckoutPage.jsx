import { useState } from 'react';
import { CartPanel } from '../components/CartPanel';
import { ChatBot } from '../components/ChatBot';

export function CheckoutPage({
  cart,
  onRemoveFromCart,
  onUpdateQty,
  onCheckout,
  orderBusy,
  lastOrderId,
  lastOrderTotal,
  lastPaymentMethod,
  onCardPay,
  onSlipUpload,
  bankDetails,
  chatMessages,
  onSendChat,
  userName,
  userProfile,
}) {
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState('');
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * (item.qty || 1), 0);
  const taxTotal = cart.reduce((sum, item) => {
    const rate = item.category === 'watch' ? 0.1 : 0.05;
    return sum + Number(item.price || 0) * (item.qty || 1) * rate;
  }, 0);
  const estimatedTotal = subtotal + taxTotal;

  const applyPromo = (e) => {
    e.preventDefault();
    setPromoStatus('Promo codes are not active yet.');
  };

  const handleCardPay = () => {
    onCardPay?.();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-ink text-white grid place-items-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
              <path d="M7 6h14l-1.5 8.5a2 2 0 0 1-2 1.7H9.5a2 2 0 0 1-2-1.6L5 4H2" />
              <circle cx="10" cy="20" r="1.6" />
              <circle cx="17" cy="20" r="1.6" />
            </svg>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Checkout</p>
            <h2 className="font-display text-2xl">My Cart</h2>
          </div>
        </div>
        <span className="pill">{cart.length} items</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto] items-start">
        <div className="space-y-6 lg:row-start-1 lg:col-start-1">
          <CartPanel
            cart={cart}
            onRemove={onRemoveFromCart}
            onUpdateQty={onUpdateQty}
            onCheckout={onCheckout}
            busy={orderBusy}
            lastOrder={lastOrderId}
            onSlipUpload={onSlipUpload}
            userProfile={userProfile}
            lastPaymentMethod={lastPaymentMethod}
          />

          <div className="rounded-2xl bg-ink text-white p-6 shadow-floating">
            <form onSubmit={applyPromo} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-white/60">Promo code</label>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code"
                    className="flex-1 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  <button type="submit" className="rounded-xl bg-white text-ink px-4 py-2 text-sm font-semibold">
                    Apply
                  </button>
                </div>
                {promoStatus && <p className="text-xs text-white/60 mt-2">{promoStatus}</p>}
              </div>
              <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between text-white/70">
                  <span>Shipping cost</span>
                  <span>TBD</span>
                </div>
                <div className="flex items-center justify-between text-white/70">
                  <span>Discount</span>
                  <span>- Rs. 0</span>
                </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Tax</span>
                <span>Rs. {taxTotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-lg font-semibold pt-2">
                <span>Estimated Total</span>
                <span>Rs. {estimatedTotal.toLocaleString()}</span>
              </div>
              </div>
              <p className="text-xs text-white/60">Complete your details on the left to place the order.</p>
            </form>
          </div>
        </div>

        <div className="lg:row-start-2 lg:col-start-1">
          <div className="rounded-2xl p-5 md:p-6 border border-ink/10 bg-gradient-to-r from-[#eef3ff] via-white to-[#f4f7ff] shadow-floating w-full">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <p className="pill bg-ink text-white">Payment options</p>
              <span className="text-xs text-ink/70">PayHere supports Visa / MasterCard</span>
            </div>
            <div className="space-y-4">
              <div className="rounded-xl bg-white/70 border border-ink/5 p-3 space-y-2">
                <p className="text-sm font-semibold text-ink">Bank transfer</p>
                <ul className="text-sm text-ink/80 list-disc pl-4 space-y-1">
                  <li>Create the order and note the Order ID.</li>
                  <li>Use that Order ID in your bank transfer remarks.</li>
                  <li>Upload the slip here for verification.</li>
                </ul>
              </div>
              {bankDetails && (
                <div className="rounded-xl border border-ink/10 bg-white p-3 space-y-1 shadow-sm">
                  <p className="text-sm font-semibold">Account: {bankDetails.accountName}</p>
                  <p className="text-sm">Number: {bankDetails.accountNumber}</p>
                  <p className="text-sm">Bank: {bankDetails.bankName}</p>
                  <p className="text-xs text-ink/60">{bankDetails.instructions}</p>
                </div>
              )}

              <div className="rounded-xl bg-white/80 border border-ink/5 p-3 space-y-3 shadow-sm">
                <p className="text-sm font-semibold text-ink">Card payment (PayHere)</p>
                <ul className="text-sm text-ink/80 list-disc pl-4 space-y-1">
                  <li>Select "Card payment" in checkout.</li>
                  <li>Create the order to get the PayHere button.</li>
                  <li>Complete payment securely on PayHere.</li>
                </ul>
                <button
                  type="button"
                  onClick={handleCardPay}
                  disabled={!lastOrderId || lastPaymentMethod !== 'card'}
                  className="rounded-full px-4 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition disabled:opacity-60 w-full"
                >
                  {lastOrderId ? `Pay Rs. ${Number(lastOrderTotal || 0).toLocaleString()}` : 'Create order to pay'}
                </button>
                {lastPaymentMethod !== 'card' && (
                  <p className="text-xs text-ink/60">
                    Pick "Card payment" before creating the order to enable this button.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:row-start-1 lg:row-span-2 lg:col-start-2">
          <ChatBot messages={chatMessages} onSend={onSendChat} userName={userName} className="h-full max-h-none" />
        </div>
      </div>
    </main>
  );
}
