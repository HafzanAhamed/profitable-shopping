import { useEffect, useState } from 'react';
import { deleteOrder, fetchOrders } from '../api';

export function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('Loading orders...');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
      setStatus(data.length ? '' : 'No orders yet.');
    } catch (err) {
      setStatus('Unable to load orders.');
    }
  };

  const renderTotal = (order) => {
    if (typeof order.total === 'number') return order.total;
    return order.items.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0);
  };

  const handleDelete = async (orderId) => {
    const ok = window.confirm('Delete this order? This cannot be undone.');
    if (!ok) return;
    try {
      await deleteOrder(orderId);
      setOrders((prev) => prev.filter((order) => order._id !== orderId));
    } catch (err) {
      setStatus('Unable to delete order.');
    }
  };

  return (
    <div className="card-glow rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="pill">Admin</p>
          <h3 className="font-display text-xl mt-1">Orders overview</h3>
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
        {orders.map((order) => (
          <div key={order._id} className="rounded-xl border border-mist bg-white p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Order {order.orderId}</p>
                <p className="text-xs text-ink/60">
                  {order.customer?.name} | {order.customer?.phone} | {order.customer?.address}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="pill">Rs. {renderTotal(order).toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(order._id)}
                  className="text-xs font-semibold text-white bg-coral px-3 py-1 rounded-full hover:bg-ink"
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="space-y-1">
              {order.items.map((item, idx) => (
                <div key={idx} className="text-sm text-ink/80 flex justify-between">
                  <span>
                    {item.title} | size {item.size || '-'} | qty {item.qty || 1}
                  </span>
                  <span>Rs. {(item.price || 0) * (item.qty || 1)}</span>
                </div>
              ))}
            </div>
            {order.paymentSlipUrl && (
              <a
                href={order.paymentSlipUrl}
                className="text-xs text-aqua font-semibold underline"
                target="_blank"
                rel="noreferrer"
              >
                View slip
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
