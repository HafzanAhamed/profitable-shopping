import { useEffect, useState } from 'react';
import { PaymentSlipUpload } from './PaymentSlipUpload';

export function CartPanel({
  cart,
  onRemove,
  onUpdateQty,
  onCheckout,
  busy,
  lastOrder,
  onSlipUpload,
  onNameChange,
  userProfile,
  lastPaymentMethod,
}) {
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', email: '' });
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const quantityOptions = [1, 2, 3, 4, 5];

  useEffect(() => {
    if (!userProfile) return;
    setCustomer({
      name: userProfile.name || '',
      phone: userProfile.phone || '',
      address: userProfile.address || '',
      email: userProfile.email || '',
    });
  }, [userProfile?.name, userProfile?.phone, userProfile?.address, userProfile?.email]);

  const total = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onCheckout({ ...customer, total, paymentMethod });
  };

  return (
    <div className="rounded-2xl border border-ink/10 bg-white/95 shadow-floating overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-ink/5 bg-ink text-white">
        <div className="flex items-center gap-3">
          <span className="text-sm uppercase tracking-[0.3em] text-white/60">My Cart</span>
          <span className="text-xs px-2 py-1 rounded-full bg-white/10">{cart.length} items</span>
        </div>
        <span className="text-sm text-white/70">Subtotal Rs. {total.toLocaleString()}</span>
      </div>

      <div className="px-6 py-5 space-y-4">
        {cart.length === 0 && <p className="text-sm text-ink/60">Add pieces from the catalog to proceed.</p>}

        {cart.length > 0 && (
          <div className="hidden md:grid grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)] text-xs uppercase tracking-[0.2em] text-ink/50">
            <span>Product</span>
            <span className="text-center">Quantity</span>
            <span className="text-right">Total</span>
          </div>
        )}

        <div className="space-y-3">
          {cart.map((item) => {
            const qty = item.qty || 1;
            return (
              <div
                key={`${item._id}-${item.size}-${item.photoIndex}`}
                className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)] items-center border border-mist rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-20 rounded-xl bg-mist overflow-hidden flex-shrink-0">
                    {item.colorImage ? (
                      <img src={item.colorImage} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-ink/10" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-ink/60">Size: {item.size || '-'}</p>
                    <div className="flex items-center gap-3 text-xs text-ink/60 mt-2">
                      <span>Rs. {Number(item.price || 0).toLocaleString()}</span>
                      <button
                        type="button"
                        onClick={() => onRemove(item._id, item.size, item.photoIndex)}
                        className="text-coral font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex md:justify-center">
                  <select
                    value={qty}
                    onChange={(e) => onUpdateQty?.(item._id, item.size, item.photoIndex, Number(e.target.value))}
                    className="rounded-xl border border-mist px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
                  >
                    {quantityOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-right font-semibold">
                  Rs. {(Number(item.price || 0) * qty).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-6 py-5 border-t border-ink/10 bg-ink text-white">
        <h3 className="font-display text-lg">Customer details</h3>
        <p className="text-xs text-white/60 mt-1">We will use this for delivery and payment confirmation.</p>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3">
            <input
              required
              placeholder="Full name"
              className="w-full rounded-xl border border-white/10 px-4 py-3 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-aqua"
              value={customer.name}
              onChange={(e) => {
                setCustomer((p) => ({ ...p, name: e.target.value }));
                onNameChange?.(e.target.value);
              }}
            />
            <input
              required
              placeholder="Email"
              className="w-full rounded-xl border border-white/10 px-4 py-3 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-aqua"
              value={customer.email}
              onChange={(e) => setCustomer((p) => ({ ...p, email: e.target.value }))}
            />
            <input
              required
              placeholder="Phone / Contact number"
              className="w-full rounded-xl border border-white/10 px-4 py-3 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-aqua"
              value={customer.phone}
              onChange={(e) => setCustomer((p) => ({ ...p, phone: e.target.value }))}
            />
            <textarea
              required
              placeholder="Delivery address"
              className="w-full rounded-xl border border-white/10 px-4 py-3 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-aqua min-h-[90px]"
              value={customer.address}
              onChange={(e) => setCustomer((p) => ({ ...p, address: e.target.value }))}
            />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/10 p-3 space-y-2 text-white">
            <p className="text-sm font-semibold">Payment method</p>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentMethod"
                value="bank_transfer"
                checked={paymentMethod === 'bank_transfer'}
                onChange={() => setPaymentMethod('bank_transfer')}
              />
              Bank transfer
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={() => setPaymentMethod('card')}
              />
              Card payment (PayHere)
            </label>
          </div>
          <button
            type="submit"
            disabled={busy || cart.length === 0}
            className="w-full rounded-full px-5 py-3 font-semibold bg-white text-ink hover:bg-white/90 transition disabled:opacity-60"
          >
            {busy
              ? 'Creating order...'
              : paymentMethod === 'card'
              ? 'Create order & pay by card'
              : 'Create order & get bank details'}
          </button>
        </form>

        {lastOrder && lastPaymentMethod !== 'card' && (
          <div className="mt-4 text-sm text-ink bg-white/90 rounded-xl p-3">
            <p className="font-semibold">Order ID: {lastOrder}</p>
            <p>Upload your bank transfer slip for verification.</p>
            <PaymentSlipUpload onUpload={onSlipUpload} disabled={!lastOrder} />
          </div>
        )}
      </div>
    </div>
  );
}
