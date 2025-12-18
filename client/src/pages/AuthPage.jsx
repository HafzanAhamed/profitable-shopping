import { useEffect, useState } from 'react';
import { adminLogin, loginCustomer, registerCustomer } from '../api';

export function AuthPage({ onAuth, mode = 'login', setMode }) {
  const [authMode, setAuthMode] = useState(mode);
  const [form, setForm] = useState({
    name: '',
    role: 'customer',
    email: '',
    phone: '',
    address: '',
    password: '',
    loginId: '',
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    setAuthMode(mode);
  }, [mode]);

  const isSignup = authMode === 'signup';
  const isAdmin = form.role === 'admin';
  const showName = isSignup;
  const showContactFields = isSignup;
  const showPassword = true;
  const showLoginId = !isSignup;

  const toggleMode = () => {
    const next = authMode === 'signup' ? 'login' : 'signup';
    setAuthMode(next);
    setMode?.(next);
    setStatus('');
    if (next === 'signup') {
      setForm((prev) => ({ ...prev, role: 'customer' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      if (isSignup) {
        if (!form.name || !form.email || !form.phone || !form.address || !form.password) {
          setStatus('Please fill all fields for sign up');
          return;
        }
        const res = await registerCustomer({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          password: form.password,
        });
        onAuth({
          name: res.user?.name,
          role: res.user?.role || 'customer',
          email: res.user?.email,
          phone: res.user?.phone,
          address: res.user?.address,
        });
        setStatus('Account created');
        return;
      }

      if (!form.loginId || !form.password) {
        setStatus('Email/phone and password are required');
        return;
      }

      if (isAdmin) {
        const res = await adminLogin({ loginId: form.loginId, password: form.password });
        onAuth({ name: res.user?.name, role: res.user?.role || 'admin', token: res.token, email: res.user?.email });
        setStatus('Logged in as admin');
        return;
      }

      const res = await loginCustomer({ loginId: form.loginId, password: form.password });
      onAuth({
        name: res.user?.name,
        role: res.user?.role || 'customer',
        email: res.user?.email,
        phone: res.user?.phone,
        address: res.user?.address,
      });
      setStatus('Logged in');
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to authenticate';
      setStatus(message);
    }
  };

  return (
    <main className="max-w-xl mx-auto px-4 py-10">
      <div className="card-glow rounded-2xl p-6 space-y-4">
        <p className="pill">{authMode === 'signup' ? 'Sign up' : 'Login'}</p>
        <h3 className="font-display text-2xl">
          {authMode === 'signup' ? 'Create your account' : 'Welcome back'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          {showName && (
            <input
              required
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            />
          )}

          {showLoginId && (
            <input
              required
              placeholder="Email or phone"
              value={form.loginId}
              onChange={(e) => setForm((p) => ({ ...p, loginId: e.target.value }))}
              className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            />
          )}

          {showContactFields && (
            <>
              <input
                required
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
              />
              <input
                required
                placeholder="Contact number"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
              />
              <textarea
                required
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua min-h-[80px]"
              />
            </>
          )}

          {showPassword && (
            <input
              required
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            />
          )}

          {!isSignup && (
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full rounded-xl border border-mist/80 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-aqua"
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          )}

          {!isSignup && isAdmin && (
            <p className="text-xs text-ink/60">
              Admin login uses the fixed email/phone and password set in `server/.env`.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full px-5 py-3 font-semibold bg-ink text-white hover:bg-ink/90 transition"
          >
            {authMode === 'signup' ? 'Sign up' : 'Login'}
          </button>
        </form>
        {status && <p className="text-sm text-ink/70">{status}</p>}
        <button className="text-sm text-aqua underline" onClick={toggleMode}>
          {authMode === 'signup' ? 'Already have an account? Login' : 'No account? Sign up'}
        </button>
      </div>
    </main>
  );
}
