import { useEffect, useState } from 'react';
import { API_BASE, deleteProduct, fetchProducts } from '../api';

export function AdminProductsList() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('Loading products...');

  const load = async () => {
    try {
      const data = await fetchProducts();
      setProducts(data);
      setStatus(data.length ? '' : 'No products yet.');
    } catch (err) {
      setStatus('Unable to load products.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (productId) => {
    const ok = window.confirm('Delete this product? This cannot be undone.');
    if (!ok) return;
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((item) => item._id !== productId));
    } catch (err) {
      setStatus('Unable to delete product.');
    }
  };

  return (
    <div className="card-glow rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="pill">Admin</p>
          <h3 className="font-display text-xl mt-1">Manage products</h3>
        </div>
        <button
          onClick={load}
          className="text-xs font-semibold text-ink hover:text-ink/70 rounded-full bg-mist px-3 py-1"
        >
          Refresh
        </button>
      </div>
      {status && <p className="text-sm text-ink/60">{status}</p>}
      <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
        {products.map((product) => (
          <div key={product._id} className="rounded-xl border border-mist bg-white p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-20 rounded-xl bg-mist overflow-hidden flex-shrink-0">
                {product.photos?.[0]?.imageUrl ? (
                  <img
                    src={
                      product.photos[0].imageUrl.startsWith('http')
                        ? product.photos[0].imageUrl
                        : `${API_BASE}${product.photos[0].imageUrl}`
                    }
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-ink/10" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold">{product.title}</p>
                <p className="text-xs text-ink/60">
                  Rs. {Number(product.price || 0).toLocaleString()} · {product.category}
                </p>
                {product.offerText && <p className="text-xs text-ink/60">{product.offerText}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(product._id)}
                className="text-xs font-semibold text-white bg-coral px-3 py-2 rounded-full hover:bg-ink"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
