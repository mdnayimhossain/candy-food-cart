import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar({ user, onLogout, cartCount }) {
  const { pathname } = useLocation();
  return (
    <header className="navbar">
      <Link to="/" className="logo">
        <img src="/logo.svg" alt="Candy Food Cart Logo" />
        <span>Candy Food Cart</span>
      </Link>
      <nav className="nav-links">
        <Link to="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
        <Link to="/menu" className={pathname === '/menu' ? 'active' : ''}>Menu</Link>
        <Link to="/how-it-works" className={pathname === '/how-it-works' ? 'active' : ''}>How It Works</Link>
        <Link to="/about" className={pathname === '/about' ? 'active' : ''}>About</Link>
        <Link to="/contact" className={pathname === '/contact' ? 'active' : ''}>Contact</Link>
        {user ? (
          <>
            <Link to="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>
              Dashboard ({user.role})
            </Link>
            {cartCount > 0 && <Link to="/menu">Cart ({cartCount})</Link>}
            <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <Link to="/signin" className="btn">Sign In / Sign Up</Link>
        )}
      </nav>
    </header>
  );
}

function HomePage({ user }) {
  return (
    <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 24px 36px', textAlign: 'center' }}>
      <main style={{ maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'clamp(42px, 6vw, 72px)', lineHeight: 1.1, marginBottom: 20 }}>
          Craft Your<br />Perfect <span style={{ color: '#ff85c0' }}>Meal</span>
        </h1>
        <p style={{ fontSize: 20, color: '#f3e8ff', marginBottom: 32 }}>
          Premium ingredients. Personalized by you. Delivered with perfection.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/menu" className="btn">
            Explore Menu
          </Link>
          {!user && (
            <Link to="/signin" className="btn btn-secondary">Sign In / Sign Up</Link>
          )}
        </div>
      </main>

      <div className="glass-card" style={{ maxWidth: 960, margin: '48px auto 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 20, textAlign: 'center' }}>
        <div><h3>10K+</h3><p style={{ color: '#e9d5ff' }}>Happy Customers</p></div>
        <div><h3>50+</h3><p style={{ color: '#e9d5ff' }}>Ingredients</p></div>
        <div><h3>4.8 ★</h3><p style={{ color: '#e9d5ff' }}>Average Rating</p></div>
        <div><h3>30 Min</h3><p style={{ color: '#e9d5ff' }}>Delivery</p></div>
      </div>
    </div>
  );
}

function MenuPage({ user, cart, setCart }) {
  const [menu, setMenu] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setMenu)
      .catch(() => {
        setMenu([
          { id: 1, name: 'Signature Candy Bowl', category: 'Bowls', price: 14.99, description: 'Custom artisan bowl with fresh seasonal ingredients and house glaze.' },
          { id: 2, name: 'Caramelized Grill Platter', category: 'Platters', price: 18.50, description: 'Flame-grilled protein with sweet-savory glaze and roasted sides.' },
          { id: 3, name: 'Velvet Spice Wrap', category: 'Wraps', price: 11.99, description: 'Warm artisan flatbread filled with spiced fillings and signature sauce.' },
          { id: 4, name: 'Sweet & Savory Fusion Box', category: 'Boxes', price: 16.25, description: 'Chef-curated tasting box crafted to order.' }
        ]);
      });
  }, []);

  const addToCart = (item) => {
    if (!user) {
      navigate('/signin');
      return;
    }
    setCart((prev) => [...prev, item]);
    setMessage(`${item.name} added to cart!`);
    setTimeout(() => setMessage(''), 2500);
  };

  const placeOrder = async () => {
    if (!user) return navigate('/signin');
    const total = cart.reduce((sum, i) => sum + i.price, 0);
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, userName: user.name, items: cart, total })
    });
    if (res.ok) {
      setCart([]);
      navigate('/dashboard');
    }
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <h1>Candy Food Cart Menu</h1>
        {cart.length > 0 && (
          <button className="btn" onClick={placeOrder}>
            Checkout ({cart.length} items — ${cart.reduce((s, i) => s + i.price, 0).toFixed(2)})
          </button>
        )}
      </div>
      {message && <p style={{ color: '#ff85c0', marginTop: 12 }}>{message}</p>}
      <div className="grid-cards">
        {menu.map((item) => (
          <div className="glass-card" key={item.id}>
            <span style={{ fontSize: 13, color: '#ff85c0' }}>{item.category}</span>
            <h2 style={{ margin: '8px 0' }}>{item.name}</h2>
            <p style={{ color: '#e9d5ff', marginBottom: 16 }}>{item.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 20 }}>${item.price.toFixed(2)}</strong>
              <button className="btn" onClick={() => addToCart(item)}>
                {user ? 'Add to Cart' : 'Sign In to Order'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SignInPage({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Sign in failed');
    localStorage.setItem('cfc_user', JSON.stringify(data.user));
    setUser(data.user);
    navigate('/dashboard');
  };

  return (
    <div className="page-container" style={{ maxWidth: 460 }}>
      <div className="glass-card">
        <h1 style={{ marginBottom: 16 }}>Sign In</h1>
        {error && <p style={{ color: '#fb7185', marginBottom: 12 }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="btn" style={{ width: '100%' }}>Sign In</button>
        </form>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          Don&apos;t have an account? <Link to="/signup" style={{ color: '#ff85c0' }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}

function SignUpPage({ setUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Sign up failed');
    localStorage.setItem('cfc_user', JSON.stringify(data.user));
    setUser(data.user);
    navigate('/dashboard');
  };

  return (
    <div className="page-container" style={{ maxWidth: 480 }}>
      <div className="glass-card">
        <h1 style={{ marginBottom: 16 }}>Create Account</h1>
        {error && <p style={{ color: '#fb7185', marginBottom: 12 }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <label>Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user" style={{ color: '#000' }}>Customer</option>
            <option value="chef" style={{ color: '#000' }}>Chef</option>
            <option value="owner" style={{ color: '#000' }}>Owner</option>
          </select>
          <button type="submit" className="btn" style={{ width: '100%' }}>Sign Up</button>
        </form>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          Already have an account? <Link to="/signin" style={{ color: '#ff85c0' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

function DashboardPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', category: 'Specials', price: '', description: '' });
  const navigate = useNavigate();

  const loadOrders = () => {
    fetch('/api/orders').then((r) => r.json()).then(setOrders).catch(() => {});
  };

  useEffect(() => {
    if (!user) return navigate('/signin');
    loadOrders();
  }, [user, navigate]);

  const updateStatus = async (id, status) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadOrders();
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    });
    setNewItem({ name: '', category: 'Specials', price: '', description: '' });
    alert('Menu item added!');
  };

  if (!user) return null;
  const visibleOrders = user.role === 'user' ? orders.filter((o) => o.userId === user.id) : orders;

  return (
    <div className="page-container">
      <h1>Welcome, {user.name} ({user.role.toUpperCase()})</h1>

      {user.role === 'owner' && (
        <div className="glass-card" style={{ marginTop: 24 }}>
          <h2 style={{ marginBottom: 12 }}>Add New Menu Item</h2>
          <form onSubmit={addMenuItem}>
            <input placeholder="Item Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} required />
            <input placeholder="Category" value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} />
            <input type="number" step="0.01" placeholder="Price" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} required />
            <textarea placeholder="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} />
            <button type="submit" className="btn">Add Item</button>
          </form>
        </div>
      )}

      <h2 style={{ marginTop: 32 }}>Orders ({visibleOrders.length})</h2>
      <div className="grid-cards">
        {visibleOrders.map((order) => (
          <div className="glass-card" key={order.id}>
            <h3>Order #{String(order.id).slice(-4)}</h3>
            <p>Customer: {order.userName}</p>
            <p>Total: ${Number(order.total).toFixed(2)}</p>
            <p style={{ color: '#ff85c0', margin: '8px 0' }}>Status: {order.status}</p>
            {(user.role === 'chef' || user.role === 'owner') && (
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button className="btn btn-secondary" onClick={() => updateStatus(order.id, 'Ready')}>Mark Ready</button>
                <button className="btn" onClick={() => updateStatus(order.id, 'Delivered')}>Delivered</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function InfoPage({ title, text }) {
  return (
    <div className="page-container">
      <div className="glass-card">
        <h1 style={{ marginBottom: 16 }}>{title}</h1>
        <p style={{ fontSize: 18, lineHeight: 1.7, color: '#f3e8ff' }}>{text}</p>
      </div>
    </div>
  );
}

function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setSent('Thank you for contacting Candy Food Cart!');
      setForm({ name: '', email: '', message: '' });
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 560 }}>
      <div className="glass-card">
        <h1 style={{ marginBottom: 16 }}>Contact Candy Food Cart</h1>
        {sent && <p style={{ color: '#ff85c0', marginBottom: 12 }}>{sent}</p>}
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <label>Message</label>
          <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <button type="submit" className="btn">Send Message</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cfc_user'));
    } catch {
      return null;
    }
  });
  const [cart, setCart] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem('cfc_user');
    setUser(null);
    setCart([]);
  };

  return (
    <>
      <div className="home-bg" />
      <Navbar user={user} onLogout={handleLogout} cartCount={cart.length} />
      <Routes>
        <Route path="/" element={<HomePage user={user} />} />
        <Route path="/menu" element={<MenuPage user={user} cart={cart} setCart={setCart} />} />
        <Route path="/how-it-works" element={<InfoPage title="How It Works" text="1. Sign In or Create an Account. 2. Browse our artisan Candy Food Cart menu. 3. Add your favorite meals to your cart and place your order. 4. Track your order live from our chefs to your door." />} />
        <Route path="/about" element={<InfoPage title="About Candy Food Cart" text="Candy Food Cart brings together artisan flavors, fresh ingredients, and a seamless full-stack ordering experience for customers, chefs, and owners." />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/signin" element={<SignInPage setUser={setUser} />} />
        <Route path="/signup" element={<SignUpPage setUser={setUser} />} />
        <Route path="/dashboard" element={<DashboardPage user={user} />} />
      </Routes>
    </>
  );
}
