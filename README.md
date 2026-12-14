# 🍬 Candy Food Cart

A modern, full-stack **React + Express** food-ordering and multi-role management platform.

**Live Demo:** [https://candy-food-cart.vercel.app](https://candy-food-cart.vercel.app)

---

## ✨ Features

- **Open Browsing:** Visitors can explore Home, Menu, How It Works, About, and Contact pages without signing in.
- **Authenticated Ordering:** Sign In / Sign Up is required to add items to the cart, place orders, and access role-based dashboards.
- **Multi-Role Dashboards:**
  - **Customer:** View order history and live order status.
  - **Chef:** View incoming orders and update status (`Preparing` → `Ready` → `Delivered`).
  - **Owner:** Manage orders and add new menu items.
- **Modern Luxury UI:** Times New Roman typography, frosted-glass cards, smooth CSS animations, and gradient pill buttons.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, React Router DOM, CSS3
- **Backend:** Node.js, Express.js, CORS, JSON file persistence (`backend/data/db.json`)
- **Deployment:** Vercel (Frontend) & GitHub

---

## 🚀 Getting Started

### 1. Start the Backend
```bash
cd backend
npm install
npm start
```
The backend runs on `http://localhost:5000`.

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new user (`user`, `chef`, `owner`) |
| `POST` | `/api/auth/signin` | Authenticate user |
| `GET` | `/api/menu` | Fetch all menu items |
| `POST` | `/api/menu` | Add a new menu item (Owner) |
| `GET` | `/api/orders` | Fetch orders |
| `POST` | `/api/orders` | Place a new order |
| `PATCH` | `/api/orders/:id` | Update order status |
| `POST` | `/api/contact` | Submit a contact message |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
