import { AdminForm } from '../components/AdminForm';
import { AdminProductsList } from '../components/AdminProductsList';
import { OrdersList } from '../components/OrdersList';
import { AdminChat } from '../components/AdminChat';

export function AdminPage({ onCreateProduct, uploading }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1533] via-[#0d1f4c] to-[#0b1533] py-10">
      <main className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-white mb-2">
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">Admin Console</p>
          <h1 className="font-display text-3xl">Manage catalog, orders, and chat</h1>
        </div>
        <AdminForm onSubmit={onCreateProduct} loading={uploading} />
        <AdminProductsList />
        <OrdersList />
        <AdminChat />
      </main>
    </div>
  );
}
