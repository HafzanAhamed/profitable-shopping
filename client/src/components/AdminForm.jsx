import { useState } from 'react';

export function AdminForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    title: '',
    price: '',
    description: '',
    offerText: '',
    category: 'clothing',
  });
  const [photos, setPhotos] = useState([{ file: null, sizes: '', preview: null }]);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoFile = (index, file) => {
    setPhotos((prev) =>
      prev.map((p, i) => (i === index ? { ...p, file, preview: file ? URL.createObjectURL(file) : null } : p))
    );
  };

  const handlePhotoSizes = (index, sizes) => {
    setPhotos((prev) => prev.map((p, i) => (i === index ? { ...p, sizes } : p)));
  };

  const submit = async (e) => {
    e.preventDefault();
    const validPhotos = photos.filter((p) => p.file);
    if (!validPhotos.length) {
      setMessage('Please add at least one photo');
      return;
    }
    setMessage('');
    const data = new FormData();
    ['title', 'price', 'description', 'offerText', 'category'].forEach((key) => data.append(key, form[key]));
    const photoMeta = validPhotos.map((p) => ({
      sizes: p.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }));
    data.append('photoMeta', JSON.stringify(photoMeta));
    validPhotos.forEach((p) => data.append('images', p.file));
    await onSubmit(data);
    setForm({
      title: '',
      price: '',
      description: '',
      offerText: '',
      category: 'clothing',
    });
    setPhotos([{ file: null, sizes: '', preview: null }]);
  };

  return (
    <div className="card-glow rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="pill">Admin</p>
          <h2 className="font-display text-xl mt-2">Upload & label clothing</h2>
        </div>
        <span className="text-xs text-ink/60">Instantly appears in customer catalog</span>
      </div>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink/80">Title</span>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            placeholder="Ex: Linen co-ord set"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink/80">Price (Rs.)</span>
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            required
            type="number"
            min="0"
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            placeholder="1499"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink/80">Offer / Badge text</span>
          <input
            name="offerText"
            value={form.offerText}
            onChange={handleChange}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            placeholder="New drop | 15% off"
          />
        </label>
        <label className="flex flex-col gap-2 md:col-span-2">
          <span className="text-sm font-semibold text-ink/80">Description</span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua min-h-[90px]"
            placeholder="Fabric, fit, size notes..."
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink/80">Category</span>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
          >
            <option value="clothing">Men&apos;s Clothing</option>
            <option value="watch">Watches</option>
          </select>
        </label>
        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink/80">Photos + available sizes</span>
            <button
              type="button"
              onClick={() => setPhotos((prev) => [...prev, { file: null, sizes: '', preview: null }])}
              className="text-sm font-semibold text-ink hover:text-ink/80"
            >
              + Add another photo
            </button>
          </div>
          <div className="grid gap-4">
            {photos.map((p, idx) => (
              <div key={idx} className="grid md:grid-cols-3 gap-3 rounded-xl border border-mist p-3">
                <div className="md:col-span-2 flex flex-col gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoFile(idx, e.target.files?.[0] || null)}
                    className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  {p.preview && (
                    <div className="relative rounded-lg overflow-hidden bg-mist aspect-[5/3]">
                      <img src={p.preview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-ink/70">Available sizes (comma separated)</label>
                  <input
                    value={p.sizes}
                    onChange={(e) => handlePhotoSizes(idx, e.target.value)}
                    placeholder="S, M, L, XL"
                    className="rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-coral self-start"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-2 flex flex-col gap-2">
          <button
            type="submit"
            disabled={loading}
            className="self-start rounded-full px-5 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition disabled:opacity-60"
          >
            {loading ? 'Uploading...' : 'Publish product'}
          </button>
          {message && <p className="text-sm text-coral">{message}</p>}
        </div>
      </form>
    </div>
  );
}
