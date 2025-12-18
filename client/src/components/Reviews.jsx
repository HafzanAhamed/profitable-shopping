import { useEffect, useState } from 'react';
import { createReview, fetchReviews } from '../api';

export function Reviews({ products }) {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ productId: '', name: '', rating: 5, comment: '' });
  const [status, setStatus] = useState('');

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      const data = await fetchReviews(undefined, 10);
      setReviews(data);
      setStatus('');
    } catch (err) {
      console.error('Reviews load failed', err);
      setStatus('Unable to load reviews. Please check the API connection and retry.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.productId) {
      setStatus('Pick a product to review.');
      return;
    }
    setStatus('Sending...');
    try {
      const res = await createReview(form);
      setReviews((prev) => [res, ...prev].slice(0, 10));
      setForm({ productId: '', name: '', rating: 5, comment: '' });
      setStatus('Thanks for sharing your genuine review!');
    } catch (err) {
      setStatus('Could not submit review.');
    }
  };

  return (
    <div className="card-glow rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="pill">Reviews</p>
          <h3 className="font-display text-xl mt-1">Real feedback from our buyers</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink/60">Men&apos;s clothing & watches only</span>
          <button
            type="button"
            onClick={loadReviews}
            className="text-xs font-semibold text-aqua underline"
          >
            Retry
          </button>
        </div>
      </div>
      <form onSubmit={submit} className="grid md:grid-cols-2 gap-3">
        <select
          required
          value={form.productId}
          onChange={(e) => setForm((p) => ({ ...p, productId: e.target.value }))}
          className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
        >
          <option value="">Select product</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
          />
          <select
            value={form.rating}
            onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </div>
        <textarea
          required
          value={form.comment}
          onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
          placeholder="What did you like? Fit, fabric, delivery..."
          className="md:col-span-2 rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua min-h-[90px]"
        />
        <button
          type="submit"
          className="md:col-span-2 w-fit rounded-full px-5 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition"
        >
          Share review
        </button>
        {status && <p className="md:col-span-2 text-sm text-ink/70">{status}</p>}
      </form>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="rounded-xl border border-mist bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{r.name}</p>
              <span className="text-sm text-ink/60">{r.rating} / 5</span>
            </div>
            <p className="text-sm text-ink/80 mt-1">{r.comment}</p>
          </div>
        ))}
        {!reviews.length && <p className="text-sm text-ink/60">No reviews yet.</p>}
      </div>
    </div>
  );
}
