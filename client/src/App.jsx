import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  API_BASE,
  createOrder,
  createProduct,
  fetchProducts,
  getProductStream,
  uploadSlip,
  setAuthToken,
  createPayHereCheckout,
  fetchChatMessages,
  sendChatMessage,
} from './api';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AuthPage } from './pages/AuthPage';
import { SiteFooter } from './components/SiteFooter';
import './index.css';

function AppShell() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);
  const [orderBusy, setOrderBusy] = useState(false);
  const [lastOrderId, setLastOrderId] = useState('');
  const [lastOrderTotal, setLastOrderTotal] = useState(0);
  const [lastPaymentMethod, setLastPaymentMethod] = useState('bank_transfer');
  const [lastOrderOwner, setLastOrderOwner] = useState('');
  const [bankDetails, setBankDetails] = useState(null);
  const [logoErrored, setLogoErrored] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatSessionId, setChatSessionId] = useState('');
  const [user, setUser] = useState({ name: 'Guest', role: 'guest', email: '', phone: '', address: '', password: '' });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const navigate = useNavigate();
  const location = useLocation();
  const CUSTOMER_KEY = 'ps_customer_user';
  const ADMIN_KEY = 'ps_admin_user';
  const ADMIN_TOKEN_KEY = 'ps_admin_token';
  const ACTIVE_ROLE_KEY = 'ps_active_role';

  const readStoredUser = (key) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProducts();
        setProducts(data);
      } catch (e) {
        setError('Could not load products yet.');
      } finally {
        setLoadingProducts(false);
      }
    };
    load();

    const stream = getProductStream();
    stream.onmessage = (event) => {
      try {
        const product = JSON.parse(event.data);
        setProducts((prev) => [product, ...prev]);
      } catch (err) {
        console.error('Stream parse error', err);
      }
    };
    stream.addEventListener('ping', () => {});
    stream.onerror = () => {
      stream.close();
    };
    return () => stream.close();
  }, []);

  const handleCreateProduct = async (formData) => {
    setUploading(true);
    setError('');
    try {
      const res = await createProduct(formData);
      setProducts((prev) => [res.data, ...prev]);
    } catch (e) {
      setError('Upload failed. Please check the form and try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddToCart = (product, variant) => {
    const size = variant?.size;
    if (!size) return;
    const colorImage = variant?.imageUrl || product.photos?.[0]?.imageUrl || '';
    const photoIndex = variant?.photoIndex ?? 0;
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (p) => p._id === product._id && p.size === size && p.photoIndex === photoIndex
      );
      if (existingIndex !== -1) {
        return prev.map((item, index) =>
          index === existingIndex ? { ...item, qty: (item.qty || 1) + 1 } : item
        );
      }
      return [...prev, { ...product, size, photoIndex, colorImage, qty: 1 }];
    });
  };

  const handleBuyNow = (product, variant) => {
    handleAddToCart(product, variant);
    navigate('/checkout');
  };

  const handleRemoveFromCart = (id, size, photoIndex) => {
    setCart((prev) => prev.filter((item) => !(item._id === id && item.size === size && item.photoIndex === photoIndex)));
  };

  const handleUpdateQty = (id, size, photoIndex, qty) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item._id === id && item.size === size && item.photoIndex === photoIndex) {
          return { ...item, qty };
        }
        return item;
      })
    );
  };

  const resetOrderState = () => {
    setCart([]);
    setLastOrderId('');
    setLastOrderTotal(0);
    setLastPaymentMethod('bank_transfer');
    setLastOrderOwner('');
    setBankDetails(null);
    setOrderBusy(false);
  };

  const handleCheckout = async (customer) => {
    setOrderBusy(true);
    setError('');
    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item._id,
          title: item.title,
          price: item.price,
          qty: item.qty || 1,
          size: item.size,
          category: item.category || 'clothing',
        })),
        customer,
        paymentMethod: customer.paymentMethod || 'bank_transfer',
      };
      const data = await createOrder(payload);
      const ownerKey = customer.email || customer.phone || user.email || user.phone || user.name || '';
      setLastOrderId(data.orderId);
      setLastOrderTotal(data.total || 0);
      setLastPaymentMethod(customer.paymentMethod || 'bank_transfer');
      setLastOrderOwner(ownerKey);
      setBankDetails(data.bank);
      if (chatSessionId) {
        await sendChatMessage({
          sessionId: chatSessionId,
          text: `Order ${data.orderId} created. Payment method: ${customer.paymentMethod || 'bank transfer'}.`,
          customerName: user.name,
        });
      }
      setUser((prev) => ({
        ...prev,
        name: customer.name || prev.name,
        email: customer.email || prev.email,
        phone: customer.phone || prev.phone,
        address: customer.address || prev.address,
      }));
      setCart([]);
      if (customer.paymentMethod === 'card') {
        await startCardPayment(data.orderId);
      }
    } catch (e) {
      setError('Unable to create order right now.');
    } finally {
      setOrderBusy(false);
    }
  };

  const handleSendChat = async (text) => {
    if (!chatSessionId) return;
    await sendChatMessage({ sessionId: chatSessionId, text, customerName: user.name });
    const data = await fetchChatMessages(chatSessionId);
    const mapped = data.map((msg) => ({
      from: msg.from === 'admin' ? 'bot' : 'user',
      text: msg.text,
    }));
    const greeting = [
      {
        from: 'bot',
        text: 'Hi! I am the Store Assistant. Ask about sizes, delivery, or payments.',
      },
    ];
    setChatMessages(mapped.length ? [...greeting, ...mapped] : greeting);
  };

  const startCardPayment = async (orderId) => {
    const data = await createPayHereCheckout(orderId);
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = data.action;
    Object.entries(data.payload || {}).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  };

  const handleCardPay = async () => {
    if (!lastOrderId) return;
    const ownerKey = user.email || user.phone || user.name || '';
    if (lastOrderOwner && ownerKey && lastOrderOwner !== ownerKey) return;
    await startCardPayment(lastOrderId);
  };

  const handleSlipUpload = async (file, onDone) => {
    if (!lastOrderId) return;
    const ownerKey = user.email || user.phone || user.name || '';
    if (lastOrderOwner && ownerKey && lastOrderOwner !== ownerKey) return;
    try {
      const res = await uploadSlip(lastOrderId, file);
      if (chatSessionId) {
        await sendChatMessage({
          sessionId: chatSessionId,
          text: `Uploaded payment slip for ${lastOrderId}.`,
          customerName: user.name,
        });
      }
      setBankDetails((prev) => prev || res.bank);
      onDone?.();
    } catch (err) {
      setChatMessages((msgs) => [...msgs, { from: 'bot', text: 'Slip upload failed. Try again.' }]);
    }
  };

  const handleAuth = ({ name, role, token, email, phone, address, password }) => {
    resetOrderState();
    const nextRole = role || 'customer';
    const nextUser = {
      name: name || 'Guest',
      role: nextRole,
      email: email || '',
      phone: phone || '',
      address: address || '',
      password: password || '',
    };
    setUser(nextUser);
    if (nextRole === 'admin' && token) {
      setAuthToken(token);
      setAdminToken(token);
      localStorage.setItem(ADMIN_KEY, JSON.stringify(nextUser));
      localStorage.setItem(ACTIVE_ROLE_KEY, 'admin');
      setChatSessionId('');
      setChatMessages([]);
      navigate('/admin', { replace: true });
    } else {
      setAuthToken(null, { persist: false });
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(nextUser));
      localStorage.setItem(ACTIVE_ROLE_KEY, 'customer');
      setChatMessages([]);
      const chatKey = `ps_chat_session_${email || phone || name || 'customer'}`;
      let sessionId = localStorage.getItem(chatKey);
      if (!sessionId) {
        sessionId = `ps_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(chatKey, sessionId);
      }
      setChatSessionId(sessionId);
      navigate('/', { replace: true });
    }
  };

  useEffect(() => {
    try {
      const activeRole = localStorage.getItem(ACTIVE_ROLE_KEY);
      let savedAdminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
      let adminUser = readStoredUser(ADMIN_KEY);
      let customerUser = readStoredUser(CUSTOMER_KEY);
      const legacyUser = readStoredUser('ps_user');
      const legacyToken = localStorage.getItem('ps_token');

      if (legacyToken && !savedAdminToken) {
        savedAdminToken = legacyToken;
        localStorage.setItem(ADMIN_TOKEN_KEY, legacyToken);
      }
      if (legacyUser) {
        if (legacyUser.role === 'admin' && !adminUser) {
          adminUser = legacyUser;
          localStorage.setItem(ADMIN_KEY, JSON.stringify(legacyUser));
        }
        if (legacyUser.role !== 'admin' && !customerUser) {
          customerUser = legacyUser;
          localStorage.setItem(CUSTOMER_KEY, JSON.stringify(legacyUser));
        }
        localStorage.removeItem('ps_user');
      }
      if (legacyToken) {
        localStorage.removeItem('ps_token');
      }
      let effectiveRole = activeRole;
      if (!effectiveRole) {
        if (customerUser) {
          effectiveRole = 'customer';
        } else if (adminUser && savedAdminToken) {
          effectiveRole = 'admin';
        } else {
          effectiveRole = 'guest';
        }
      }
      if (effectiveRole === 'admin' && (!adminUser || !savedAdminToken)) {
        effectiveRole = customerUser ? 'customer' : 'guest';
      }
      if (effectiveRole === 'customer' && !customerUser) {
        effectiveRole = adminUser && savedAdminToken ? 'admin' : 'guest';
      }

      if (effectiveRole === 'admin' && adminUser && savedAdminToken) {
        setUser({
          name: adminUser.name || 'Admin',
          role: 'admin',
          email: adminUser.email || '',
          phone: adminUser.phone || '',
          address: adminUser.address || '',
          password: adminUser.password || '',
        });
        setAuthToken(savedAdminToken, { persist: false });
        setAdminToken(savedAdminToken);
      } else if (effectiveRole === 'customer' && customerUser) {
        setUser({
          name: customerUser.name || 'Customer',
          role: 'customer',
          email: customerUser.email || '',
          phone: customerUser.phone || '',
          address: customerUser.address || '',
          password: customerUser.password || '',
        });
        setAuthToken(null, { persist: false });
        setAdminToken(savedAdminToken);
      } else {
        setUser({ name: 'Guest', role: 'guest', email: '', phone: '', address: '', password: '' });
        setAuthToken(null, { persist: false });
        setAdminToken(savedAdminToken);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (user.role !== 'customer') return;
    const chatKey = `ps_chat_session_${user.email || user.phone || user.name || 'customer'}`;
    let sessionId = localStorage.getItem(chatKey);
    if (!sessionId) {
      sessionId = `ps_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(chatKey, sessionId);
    }
    setChatSessionId(sessionId);
  }, [user.role, user.email, user.phone, user.name]);

  useEffect(() => {
    if (!chatSessionId) return;
    const load = async () => {
      try {
        const data = await fetchChatMessages(chatSessionId);
        const mapped = data.map((msg) => ({
          from: msg.from === 'admin' ? 'bot' : 'user',
          text: msg.text,
        }));
        const greeting = [
          {
            from: 'bot',
            text: 'Hi! I am the Store Assistant. Ask about sizes, delivery, or payments.',
          },
        ];
        setChatMessages(mapped.length ? [...greeting, ...mapped] : greeting);
      } catch {
        /* ignore */
      }
    };
    load();
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
  }, [chatSessionId]);

  const logout = () => {
    resetOrderState();
    setChatMessages([]);
    setChatSessionId('');
    const storedAdminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    const storedAdminUser = readStoredUser(ADMIN_KEY);
    const storedCustomerUser = readStoredUser(CUSTOMER_KEY);

    if (user.role === 'admin') {
      localStorage.removeItem(ADMIN_KEY);
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAuthToken(null);
      setAdminToken('');
      if (storedCustomerUser) {
        setUser({ ...storedCustomerUser, role: 'customer' });
        localStorage.setItem(ACTIVE_ROLE_KEY, 'customer');
        setAuthToken(null, { persist: false });
        navigate('/', { replace: true });
        return;
      }
      localStorage.setItem(ACTIVE_ROLE_KEY, 'guest');
      setUser({ name: 'Guest', role: 'guest', email: '', phone: '', address: '', password: '' });
      navigate('/auth', { replace: true });
      return;
    }

    if (user.role === 'customer') {
      localStorage.removeItem(CUSTOMER_KEY);
      if (storedAdminUser && storedAdminToken) {
        setUser({ ...storedAdminUser, role: 'admin' });
        setAdminToken(storedAdminToken);
        localStorage.setItem(ACTIVE_ROLE_KEY, 'admin');
        setAuthToken(storedAdminToken, { persist: false });
        navigate('/admin', { replace: true });
        return;
      }
      localStorage.setItem(ACTIVE_ROLE_KEY, 'guest');
      setUser({ name: 'Guest', role: 'guest', email: '', phone: '', address: '', password: '' });
      setAuthToken(null, { persist: false });
      navigate('/auth', { replace: true });
      return;
    }

    localStorage.setItem(ACTIVE_ROLE_KEY, 'guest');
    setUser({ name: 'Guest', role: 'guest', email: '', phone: '', address: '', password: '' });
    setAuthToken(null, { persist: false });
    navigate('/auth', { replace: true });
  };

  const isAdminUser = user.role === 'admin' && Boolean(adminToken);
  const switchRole = (nextRole) => {
    const storedAdminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    const storedAdminUser = readStoredUser(ADMIN_KEY);
    const storedCustomerUser = readStoredUser(CUSTOMER_KEY);

    if (nextRole === 'admin' && storedAdminUser && storedAdminToken) {
      setUser({ ...storedAdminUser, role: 'admin' });
      setAdminToken(storedAdminToken);
      setAuthToken(storedAdminToken, { persist: false });
      localStorage.setItem(ACTIVE_ROLE_KEY, 'admin');
      setAccountOpen(false);
      navigate('/admin', { replace: true });
      return;
    }

    if (nextRole === 'customer' && storedCustomerUser) {
      setUser({ ...storedCustomerUser, role: 'customer' });
      setAuthToken(null, { persist: false });
      setAdminToken(storedAdminToken);
      localStorage.setItem(ACTIVE_ROLE_KEY, 'customer');
      setAccountOpen(false);
      navigate('/', { replace: true });
    }
  };
  useEffect(() => {
    if (user.role === 'guest' && location.pathname !== '/auth') {
      navigate('/auth', { replace: true });
    }
    if (isAdminUser && location.pathname === '/auth') {
      navigate('/admin', { replace: true });
    }
    setAccountOpen(false);
  }, [user.role, location.pathname, navigate, isAdminUser]);

  const highlightProduct = useMemo(() => products[0], [products]);
  const userKey = user.email || user.phone || user.name || '';
  const orderOwnedByUser = user.role === 'customer' && lastOrderOwner && lastOrderOwner === userKey;
  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.offerText?.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, search, categoryFilter]);

  const isGuest = user.role === 'guest';
  const hasAdminSession = Boolean(readStoredUser(ADMIN_KEY)) && Boolean(localStorage.getItem(ADMIN_TOKEN_KEY));
  const hasCustomerSession = Boolean(readStoredUser(CUSTOMER_KEY));

  return (
    <div className="min-h-screen text-ink flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b border-mist/60">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full bg-ink text-white grid place-items-center font-display overflow-hidden">
              {!logoErrored && (
                <img
                  src="/profile.jpg"
                  alt="Profitable Shopping logo"
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={() => setLogoErrored(true)}
                />
              )}
              {logoErrored && <span className="relative z-10">PS</span>}
            </div>
            <div>
              <p className="font-display text-lg">Profitable Shopping</p>
              <p className="text-xs text-ink/60">Online-only | Courier delivery</p>
            </div>
          </div>
          <nav className="flex items-center gap-5 text-sm font-semibold">
            <Link
              to="/"
              className={`pb-1 border-b-2 ${
                location.pathname === '/' ? 'border-ink text-ink' : 'border-transparent hover:border-ink/40'
              }`}
            >
              Home
            </Link>
            <Link
              to="/catalog"
              className={`pb-1 border-b-2 ${
                location.pathname.startsWith('/catalog')
                  ? 'border-ink text-ink'
                  : 'border-transparent hover:border-ink/40'
              }`}
            >
              Catalog
            </Link>
            {isAdminUser && (
              <Link
                to="/admin"
                className={`pb-1 border-b-2 ${
                  location.pathname.startsWith('/admin')
                    ? 'border-ink text-ink'
                    : 'border-transparent hover:border-ink/40'
                }`}
              >
                Admin
              </Link>
            )}
            {!isAdminUser && (
              <Link
                to="/checkout"
                className={`pb-1 border-b-2 ${
                  location.pathname.startsWith('/checkout')
                    ? 'border-ink text-ink'
                    : 'border-transparent hover:border-ink/40'
                }`}
              >
                Checkout
              </Link>
            )}
            {!isGuest && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-3 px-3 py-2 rounded-full border border-ink/20 hover:border-ink/50 transition"
                  title={`Account manager for ${user.name}`}
                >
                  <span className="text-ink font-semibold">{user.name}</span>
                  <span className="w-9 h-9 rounded-full border border-ink/30 grid place-items-center">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="9" r="3" />
                      <path d="M5 19c0-3.2 2.5-5 7-5s7 1.8 7 5" />
                    </svg>
                  </span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-mist bg-white shadow-floating p-4 space-y-2 z-40">
                    <div>
                      <p className="font-semibold text-ink">{user.name}</p>
                      {user.email && <p className="text-xs text-ink/60 truncate">{user.email}</p>}
                    </div>
                    <Link
                      to="/checkout"
                      className="text-sm font-semibold text-ink hover:text-ink/70"
                      onClick={() => setAccountOpen(false)}
                    >
                      Order history / Checkout
                    </Link>
                    {user.role === 'admin' && hasCustomerSession && (
                      <button
                        type="button"
                        onClick={() => switchRole('customer')}
                        className="text-sm font-semibold text-ink hover:text-ink/70"
                      >
                        Switch to Customer
                      </button>
                    )}
                    {user.role === 'customer' && hasAdminSession && (
                      <button
                        type="button"
                        onClick={() => switchRole('admin')}
                        className="text-sm font-semibold text-ink hover:text-ink/70"
                      >
                        Switch to Admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="text-sm font-semibold text-coral hover:text-ink"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>
        </div>
      </header>

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                highlightProduct={highlightProduct}
                filteredProducts={filteredProducts}
                loadingProducts={loadingProducts}
                error={error}
                handleAddToCart={handleAddToCart}
                handleBuyNow={handleBuyNow}
                API_BASE={API_BASE}
                search={search}
                setSearch={setSearch}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                products={products}
                catalogOnly={false}
              />
            }
          />
          <Route
            path="/catalog"
            element={
              <HomePage
                highlightProduct={highlightProduct}
                filteredProducts={filteredProducts}
                loadingProducts={loadingProducts}
                error={error}
                handleAddToCart={handleAddToCart}
                handleBuyNow={handleBuyNow}
                API_BASE={API_BASE}
                search={search}
                setSearch={setSearch}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                products={products}
                catalogOnly
              />
            }
          />
        <Route
          path="/admin"
          element={
            isAdminUser ? (
              <AdminPage onCreateProduct={handleCreateProduct} uploading={uploading} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/checkout"
          element={
            isAdminUser ? (
              <Navigate to="/admin" replace />
            ) : (
              <CheckoutPage
                cart={cart}
                onRemoveFromCart={handleRemoveFromCart}
                onUpdateQty={handleUpdateQty}
                onCheckout={handleCheckout}
                orderBusy={orderBusy}
                lastOrderId={orderOwnedByUser ? lastOrderId : ''}
                lastOrderTotal={orderOwnedByUser ? lastOrderTotal : 0}
                lastPaymentMethod={orderOwnedByUser ? lastPaymentMethod : 'bank_transfer'}
                onCardPay={handleCardPay}
                onSlipUpload={handleSlipUpload}
                bankDetails={orderOwnedByUser ? bankDetails : null}
                chatMessages={chatMessages}
                onSendChat={handleSendChat}
                userName={user.name}
                userProfile={{ name: user.name, email: user.email, phone: user.phone, address: user.address }}
              />
            )
          }
        />
        <Route path="/auth" element={<AuthPage onAuth={handleAuth} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <SiteFooter />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
