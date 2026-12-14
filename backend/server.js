import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'data', 'db.json');

const defaultDb = {
  users: [
    { id: 1, name: 'Demo Customer', email: 'customer@candyfoodcart.com', password: 'password123', role: 'user' },
    { id: 2, name: 'Chef Alex', email: 'chef@candyfoodcart.com', password: 'password123', role: 'chef' },
    { id: 3, name: 'Owner Sam', email: 'owner@candyfoodcart.com', password: 'password123', role: 'owner' }
  ],
  menu: [
    { id: 1, name: 'Signature Candy Bowl', category: 'Bowls', price: 14.99, description: 'Custom artisan bowl with fresh seasonal ingredients and house glaze.', rating: 4.9 },
    { id: 2, name: 'Caramelized Grill Platter', category: 'Platters', price: 18.50, description: 'Flame-grilled protein with sweet-savory glaze and roasted sides.', rating: 4.8 },
    { id: 3, name: 'Velvet Spice Wrap', category: 'Wraps', price: 11.99, description: 'Warm artisan flatbread filled with spiced fillings and signature sauce.', rating: 4.7 },
    { id: 4, name: 'Sweet & Savory Fusion Box', category: 'Boxes', price: 16.25, description: 'Chef-curated tasting box crafted to order.', rating: 4.9 }
  ],
  orders: [],
  contacts: []
};

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json());

// Auth: Sign Up
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role = 'user' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  const db = readDb();
  if (db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const newUser = { id: Date.now(), name, email, password, role };
  db.users.push(newUser);
  writeDb(db);
  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ user: safeUser });
});

// Auth: Sign In
app.post('/api/auth/signin', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
  );
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

// Menu
app.get('/api/menu', (req, res) => {
  const db = readDb();
  res.json(db.menu);
});

app.post('/api/menu', (req, res) => {
  const { name, category, price, description } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price required.' });
  const db = readDb();
  const item = { id: Date.now(), name, category: category || 'Specials', price: Number(price), description: description || '', rating: 4.8 };
  db.menu.push(item);
  writeDb(db);
  res.status(201).json(item);
});

// Orders
app.get('/api/orders', (req, res) => {
  const db = readDb();
  res.json(db.orders);
});

app.post('/api/orders', (req, res) => {
  const { userId, userName, items, total } = req.body;
  if (!userId || !items || !items.length) {
    return res.status(400).json({ error: 'Authenticated user and items are required.' });
  }
  const db = readDb();
  const order = {
    id: Date.now(),
    userId,
    userName: userName || 'Customer',
    items,
    total: Number(total),
    status: 'Preparing',
    createdAt: new Date().toISOString()
  };
  db.orders.unshift(order);
  writeDb(db);
  res.status(201).json(order);
});

app.patch('/api/orders/:id', (req, res) => {
  const { status } = req.body;
  const db = readDb();
  const order = db.orders.find((o) => String(o.id) === String(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.status = status || order.status;
  writeDb(db);
  res.json(order);
});

// Contact
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const db = readDb();
  const entry = { id: Date.now(), name, email, message, createdAt: new Date().toISOString() };
  db.contacts.push(entry);
  writeDb(db);
  res.status(201).json({ message: 'Thank you for contacting Candy Food Cart!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Candy Food Cart backend running on http://localhost:${PORT}`);
});
