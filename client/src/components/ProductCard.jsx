import { useState } from 'react';

export function ProductCard({ product, onAdd, onBuy, assetBase }) {
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');

  const photos = product.photos || [];
  const activePhoto = photos[selectedPhoto];
  const activeSizes = activePhoto?.sizes || [];

  const getSrc = (photo) =>
    photo?.imageUrl?.startsWith('http') ? photo.imageUrl : `${assetBase}${photo?.imageUrl || ''}`;

  const handleAdd = () => {
    if (!selectedSize || !activePhoto) return;
    const variant = { size: selectedSize, photoIndex: selectedPhoto, imageUrl: activePhoto.imageUrl };
    onAdd(product, variant);
  };

  const handleBuy = () => {
    if (!selectedSize || !activePhoto) return;
    const variant = { size: selectedSize, photoIndex: selectedPhoto, imageUrl: activePhoto.imageUrl };
    onBuy?.(product, variant);
  };

  return (
    <div className="card-glow rounded-2xl overflow-hidden relative">
      <div className="p-4 flex flex-col gap-3">
        {activePhoto ? (
          <div className="relative aspect-[4/5] bg-mist rounded-2xl overflow-hidden">
            <img
              src={getSrc(activePhoto)}
              alt={product.title}
              className="w-full h-full object-cover transition duration-300"
            />
          </div>
        ) : (
          <div className="relative aspect-[4/5] bg-mist rounded-2xl overflow-hidden" />
        )}

        {photos.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedPhoto(idx);
                  setSelectedSize('');
                }}
                className={`h-14 w-14 rounded-xl border ${
                  idx === selectedPhoto ? 'border-ink' : 'border-mist'
                } overflow-hidden bg-white`}
              >
                <img src={getSrc(photo)} alt={`Color ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {activeSizes.length ? (
            activeSizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-3 py-2 rounded-full border text-sm font-semibold transition ${
                  selectedSize === size
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink/10 bg-white hover:bg-ink hover:text-white'
                }`}
              >
                {size}
              </button>
            ))
          ) : (
            <span className="text-xs text-ink/60">No sizes listed</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleBuy}
            disabled={!selectedSize || !activePhoto}
            className="rounded-full bg-aqua text-ink font-semibold py-3 hover:bg-aqua/80 transition disabled:opacity-60"
          >
            Buy now
          </button>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!selectedSize || !activePhoto}
            className="rounded-full bg-ink text-white font-semibold py-3 hover:bg-ink/90 transition disabled:opacity-60"
          >
            Add to cart
          </button>
        </div>
      </div>
      <div className="px-4 pb-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg">{product.title}</h3>
          <span className="font-semibold text-ink/80">
            Rs. {Number(product.price || 0).toLocaleString()}
          </span>
        </div>
        <p className="text-sm text-ink/70 min-h-[40px]">{product.description || 'New arrival'}</p>
        <div className="flex justify-between items-center mt-1">
          <span className="pill">{product.offerText || 'Fresh drop'}</span>
          <span className="text-xs text-ink/60">
            {selectedSize ? `Selected: ${selectedSize}` : 'Choose color & size'}
          </span>
        </div>
      </div>
    </div>
  );
}
