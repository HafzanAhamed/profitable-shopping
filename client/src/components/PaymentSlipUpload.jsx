import { useState } from 'react';

export function PaymentSlipUpload({ onUpload, disabled }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus('Please select a file');
      return;
    }
    setStatus('Uploading...');
    await onUpload(file, () => setStatus('Uploaded. We will verify and confirm.'));
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2">
      <label className="text-xs font-semibold text-ink/70">Upload payment slip</label>
      <div className="flex gap-2 items-center">
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="flex-1 rounded-xl border border-mist/80 px-3 py-2 bg-white text-sm"
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled}
          className="rounded-full px-4 py-2 bg-ink text-white text-sm font-semibold hover:bg-ink/90 disabled:opacity-60"
        >
          Send
        </button>
      </div>
      {status && <p className="text-xs text-ink/60">{status}</p>}
    </form>
  );
}
