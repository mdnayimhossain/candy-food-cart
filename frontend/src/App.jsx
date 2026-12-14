import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { DEFAULT_MENU } from './data/menuData';

const DEMO_USERS = [
  { id: 1, name: 'Demo Customer', email: 'customer@candyfoodcart.com', password: 'password123', role: 'user' },
  { id: 2, name: 'Chef Alex', email: 'chef@candyfoodcart.com', password: 'password123', role: 'chef' },
  { id: 3, name: 'Owner Sam', email: 'owner@candyfoodcart.com', password: 'password123', role: 'owner' }
];

function getLocalUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem('cfc_users'));
    return Array.isArray(saved) && saved.length ? saved : DEMO_USERS;
  } catch {
    return DEMO_USERS;
  }
}

function getLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem('cfc_orders')) || [];
  } catch {
    return [];
  }
}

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
        <Link to="/menu" className={pathname === '/menu' ? 'active' : ''}>Menu (1000+)</Link>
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
          <>
            <Link to="/signin" title="Sign in to use Cart" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              🛒 Cart
            </Link>
            <Link to="/signin" className="btn">Sign In / Sign Up</Link>
          </>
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
          1,000+ artisan dishes &amp; sweets. Personalized by you. Delivered with perfection.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/menu" className="btn">Explore Menu</Link>
          {!user && (
            <Link to="/signin" className="btn btn-secondary">Sign In / Sign Up</Link>
          )}
        </div>
      </main>

      <div className="glass-card" style={{ maxWidth: 960, margin: '48px auto 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 20, textAlign: 'center' }}>
        <div><h3>10K+</h3><p style={{ color: '#e9d5ff' }}>Happy Customers</p></div>
        <div><h3>1,020+</h3><p style={{ color: '#e9d5ff' }}>Food Items</p></div>
        <div><h3>4.8 ★</h3><p style={{ color: '#e9d5ff' }}>Average Rating</p></div>
        <div><h3>30 Min</h3><p style={{ color: '#e9d5ff' }}>Delivery</p></div>
      </div>
    </div>
  );
}

function MenuPage({ user, cart, setCart }) {
  const [menu, setMenu] = useState(DEFAULT_MENU);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [reviews, setReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cfc_reviews')) || {};
    } catch {
      return {};
    }
  });
  const [newReview, setNewReview] = useState({ author: '', rating: 5, comment: '' });
  const navigate = useNavigate();
  const perPage = 24;

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setMenu(data.length >= 1000 ? data : [...data, ...DEFAULT_MENU.slice(data.length)]);
        }
      })
      .catch(() => setMenu(DEFAULT_MENU));
  }, []);

  const categories = ['All', ...new Set(menu.map((m) => m.category))];
  const filtered = menu.filter((item) => {
    const matchCat = category === 'All' || item.category === category;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentItems = filtered.slice((page - 1) * perPage, page * perPage);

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
    const newOrder = {
      id: Date.now(),
      userId: user.id,
      userName: user.name,
      items: cart,
      total,
      status: 'Preparing',
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userName: user.name, items: cart, total })
      });
      if (!res.ok) throw new Error('API unavailable');
    } catch {
      const existing = getLocalOrders();
      localStorage.setItem('cfc_orders', JSON.stringify([newOrder, ...existing]));
    }
    setCart([]);
    navigate('/dashboard');
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <h1>Candy Food Cart Menu ({filtered.length} items)</h1>
        {cart.length > 0 && (
          <button className="btn" onClick={placeOrder}>
            Checkout ({cart.length} items — ${cart.reduce((s, i) => s + i.price, 0).toFixed(2)})
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
        <input
          style={{ flex: '1 1 260px', margin: 0 }}
          placeholder="Search 1,000 food items..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        {categories.map((c) => {
          const count = c === 'All' ? menu.length : menu.filter((m) => m.category === c).length;
          return (
            <button
              key={c}
              className={category === c ? 'btn' : 'btn btn-secondary'}
              style={{ padding: '7px 14px', fontSize: 14 }}
              onClick={() => { setCategory(c); setPage(1); }}
            >
              {c} ({count})
            </button>
          );
        })}
      </div>

      {message && <p style={{ color: '#ff85c0', marginTop: 12 }}>{message}</p>}

      <div className="grid-cards">
        {currentItems.map((item) => (
          <div className="glass-card" key={item.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedItem(item)}>
            <img
              src={item.image}
              alt={item.name}
              style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#ff85c0' }}>
              <span>{item.category}</span>
              <span>★ {item.rating || 4.8}</span>
            </div>
            <h2 style={{ margin: '8px 0', fontSize: 20 }}>{item.name}</h2>
            <p style={{ color: '#e9d5ff', marginBottom: 16 }}>{item.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 20 }}>${item.price.toFixed(2)}</strong>
              <button
                className="btn"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(item);
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedItem && (
        <div
          onClick={() => setSelectedItem(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(8, 4, 14, 0.82)',
            backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: 20, zIndex: 100
          }}
        >
          <div
            className="glass-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 620, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <img
              src={selectedItem.image}
              alt={selectedItem.name}
              style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#ff85c0' }}>{selectedItem.category} • ★ {selectedItem.rating || 4.8}</span>
              <button className="btn btn-secondary" onClick={() => setSelectedItem(null)}>Close</button>
            </div>
            <h2 style={{ margin: '10px 0' }}>{selectedItem.name}</h2>
            <p style={{ color: '#e9d5ff', marginBottom: 12 }}>{selectedItem.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <strong style={{ fontSize: 24 }}>${selectedItem.price.toFixed(2)}</strong>
              <button className="btn" onClick={() => addToCart(selectedItem)}>
                Add to Cart
              </button>
            </div>

            <hr style={{ borderColor: 'rgba(255,182,225,0.2)', marginBottom: 16 }} />
            <h3 style={{ marginBottom: 12 }}>Customer Reviews</h3>
            {(reviews[selectedItem.id] || [
              { author: 'Sarah M.', rating: 5, comment: 'Absolutely delicious and freshly prepared!' },
              { author: 'Rahul K.', rating: 4, comment: 'Great flavor and fast delivery.' }
            ]).map((rev, idx) => (
              <div key={idx} style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <strong>{rev.author}</strong> <span style={{ color: '#ff85c0' }}>{'★'.repeat(rev.rating)}</span>
                <p style={{ color: '#e9d5ff', marginTop: 4 }}>{rev.comment}</p>
              </div>
            ))}

            <form
              style={{ marginTop: 16 }}
              onSubmit={(e) => {
                e.preventDefault();
                const existing = reviews[selectedItem.id] || [
                  { author: 'Sarah M.', rating: 5, comment: 'Absolutely delicious and freshly prepared!' },
                  { author: 'Rahul K.', rating: 4, comment: 'Great flavor and fast delivery.' }
                ];
                const updated = { ...reviews, [selectedItem.id]: [{ ...newReview, author: newReview.author || (user ? user.name : 'Guest Reviewer') }, ...existing] };
                setReviews(updated);
                localStorage.setItem('cfc_reviews', JSON.stringify(updated));
                setNewReview({ author: '', rating: 5, comment: '' });
              }}
            >
              <h4 style={{ marginBottom: 8 }}>Write a Review</h4>
              <input
                placeholder="Your Name"
                value={newReview.author}
                onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                required
              />
              <select
                value={newReview.rating}
                onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r} style={{ color: '#000' }}>{r} Stars</option>
                ))}
              </select>
              <textarea
                placeholder="Share your review..."
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                required
              />
              <button type="submit" className="btn">Submit Review</button>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 32, alignItems: 'center' }}>
        <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button className="btn btn-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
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
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('cfc_user', JSON.stringify(data.user));
        setUser(data.user);
        return navigate('/dashboard');
      }
      if (res.status === 401) {
        const data = await res.json();
        return setError(data.error || 'Invalid email or password.');
      }
      throw new Error('Fallback to local');
    } catch {
      const users = getLocalUsers();
      const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!found) return setError('Invalid email or password.');
      const { password: _, ...safeUser } = found;
      localStorage.setItem('cfc_user', JSON.stringify(safeUser));
      setUser(safeUser);
      navigate('/dashboard');
    }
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
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('cfc_user', JSON.stringify(data.user));
        setUser(data.user);
        return navigate('/dashboard');
      }
      if (res.status === 409 || res.status === 400) {
        const data = await res.json();
        return setError(data.error || 'Sign up failed.');
      }
      throw new Error('Fallback to local');
    } catch {
      const users = getLocalUsers();
      if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return setError('An account with this email already exists.');
      }
      const newUser = { id: Date.now(), name, email, password, role };
      localStorage.setItem('cfc_users', JSON.stringify([...users, newUser]));
      const { password: _, ...safeUser } = newUser;
      localStorage.setItem('cfc_user', JSON.stringify(safeUser));
      setUser(safeUser);
      navigate('/dashboard');
    }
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
    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setOrders)
      .catch(() => setOrders(getLocalOrders()));
  };

  useEffect(() => {
    if (!user) return navigate('/signin');
    loadOrders();
  }, [user, navigate]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error();
    } catch {
      const updated = getLocalOrders().map((o) => (o.id === id ? { ...o, status } : o));
      localStorage.setItem('cfc_orders', JSON.stringify(updated));
    }
    loadOrders();
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
    } catch {}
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

function AboutPage() {
  return (
    <div className="page-container">
      <div className="glass-card" style={{ marginBottom: 24 }}>
        <h1 style={{ marginBottom: 16 }}>About Candy Food Cart</h1>
        <p style={{ fontSize: 18, lineHeight: 1.7, color: '#f3e8ff' }}>
          Candy Food Cart brings together artisan flavors, 1,000+ curated dishes &amp; sweets, and a seamless full-stack ordering experience for customers, chefs, and owners.
        </p>
      </div>
      <div className="glass-card" style={{ marginBottom: 24 }}>
        <h2 style={{ marginBottom: 12, color: '#ff85c0' }}>Owner &amp; Founder</h2>
        <p style={{ fontSize: 18, marginBottom: 6 }}><strong>Name:</strong> MD. Nayim Hossain</p>
        <p style={{ fontSize: 17, marginBottom: 6 }}><strong>Role:</strong> Founder &amp; Owner, Candy Food Cart</p>
        <p style={{ fontSize: 17, marginBottom: 6 }}>
          <strong>Phone No:</strong>{' '}
          <a href="tel:01642470613" style={{ color: '#ff85c0', textDecoration: 'underline' }}>01642-470613</a>
        </p>
        <p style={{ fontSize: 17 }}>
          <strong>E-mail:</strong>{' '}
          <a href="mailto:md.nayimhoosain.me.bd@gmail.com" style={{ color: '#ff85c0', textDecoration: 'underline' }}>md.nayimhoosain.me.bd@gmail.com</a>
        </p>
      </div>
      <div className="glass-card">
        <h2 style={{ marginBottom: 16, color: '#ff85c0' }}>Meet Our Chefs</h2>
        <div className="grid-cards" style={{ marginTop: 0 }}>
          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,182,225,0.15)' }}>
            <h3>Chef Alex</h3>
            <p style={{ color: '#ff85c0', fontSize: 14, margin: '4px 0 8px' }}>Executive Head Chef</p>
            <p style={{ color: '#e9d5ff', fontSize: 15 }}>Specializes in signature bowls, gourmet platters, and seasonal fusion recipes.</p>
          </div>
          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,182,225,0.15)' }}>
            <h3>Chef Maya</h3>
            <p style={{ color: '#ff85c0', fontSize: 14, margin: '4px 0 8px' }}>Pastry &amp; Candy Specialist</p>
            <p style={{ color: '#e9d5ff', fontSize: 15 }}>Crafts artisan sweets, caramelized glazes, and handcrafted desserts.</p>
          </div>
          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,182,225,0.15)' }}>
            <h3>Chef Tariq</h3>
            <p style={{ color: '#ff85c0', fontSize: 14, margin: '4px 0 8px' }}>Grill &amp; Wraps Master</p>
            <p style={{ color: '#e9d5ff', fontSize: 15 }}>Leads flame-grilled specialties, spiced wraps, and savory boxes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
    } catch {}
    setSent('Thank you for contacting Candy Food Cart!');
    setForm({ name: '', email: '', message: '' });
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
        <Route path="/how-it-works" element={
          <div className="page-container">
            <div className="glass-card">
              <h1 style={{ marginBottom: 16 }}>How It Works</h1>
              <p style={{ fontSize: 18, lineHeight: 1.7, color: '#f3e8ff' }}>
                1. Browse our 1,000-item Candy Food Cart menu. 2. Sign In or Create an Account to add items to your cart. 3. Place your order and track it live from our chefs to your door.
              </p>
            </div>
          </div>
        } />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/signin" element={<SignInPage setUser={setUser} />} />
        <Route path="/signup" element={<SignUpPage setUser={setUser} />} />
        <Route path="/dashboard" element={<DashboardPage user={user} />} />
      </Routes>
    </>
  );
}
