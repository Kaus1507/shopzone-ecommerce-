# ShopZone — Full-Stack AI-Enabled E-Commerce Platform

A modern full-stack e-commerce web application built with **React**, **Node.js**, **Express**, **MongoDB**, **HTML**, and **CSS** — featuring password-authenticated accounts (JWT + bcrypt), a **ShopZone AI Shopping Concierge**, cart & multi-step checkout, order tracking, an Admin Dashboard, and zero-config **Netlify Functions** deployment support.

---

## ✨ Key Features

- **Login & Password Authorization**:
  - User registration & login with `bcryptjs` password hashing and signed `JWT` tokens.
  - Password visibility toggles, strength meter, protected routes (`/checkout`, `/orders`, `/profile`, `/admin`), and role-based Admin access.
  - Built-in Quick Demo credentials on `/login` (`customer@shopzone.com` / `Shop@123` and `admin@shopzone.com` / `Admin@123`).
- **AI-Enabled Shopping Experience**:
  - **✨ ShopZone AI Concierge**: Natural-language search bar in the Hero & floating AI drawer (`POST /api/ai/assist`) that understands budgets (*"Gifts under ₹5,000"*, *"WFH setup under ₹25k"*), shopping intents, and returns matched cards with 1-click `+ Add to Cart`.
  - **✨ AI Quick Take & Smart Pairings**: Product Detail pages (`GET /api/ai/insights/:id`) highlight key specs, target persona, and complementary add-ons.
  - Supports **Google Gemini API** (`GEMINI_API_KEY` env var) with automatic fallback to a built-in semantic + budget AI engine so it works immediately out of the box.
- **Full-Stack E-Commerce Core**:
  - 20 seeded products across 8 categories (`Electronics`, `Clothing`, `Books`, `Home & Garden`, `Sports`, `Beauty`, `Toys`, `Automotive`) with crisp custom SVG illustrations and `₹` pricing.
  - Live search, category filter, max-price slider, sort controls, and pagination.
  - Persistent cart (synced to user account on sign-in, guest cart in `localStorage`).
  - 3-step checkout (Shipping ➔ Payment ➔ Review), 18% GST calculation, free shipping over ₹500, and order timeline tracking.
  - Admin Dashboard for inventory CRUD and live order status updates.
- **Dual-Mode Database & Netlify Serverless Ready**:
  - Connects to **MongoDB** (`MONGODB_URI`) and auto-seeds products if empty.
  - Automatically falls back to an in-memory seeded store when `MONGODB_URI` is omitted so local previews and fresh Netlify deployments work instantly.

---

## 📂 Project Structure

```
shopzone-ecommerce/
├── client/                     # React + Vite frontend
│   ├── public/products/        # 20 crisp SVG product illustrations
│   └── src/
│       ├── api/                # REST API clients (auth, products, cart, orders, ai)
│       ├── components/         # Navbar, Footer, ProductCard, AIAssistant, Toast, etc.
│       ├── context/            # AuthContext & CartContext
│       └── pages/              # Home, Products, ProductDetail, Cart, Checkout, Orders, Admin, etc.
├── server/                     # Node.js + Express backend
│   ├── config/db.js            # MongoDB connection with serverless caching
│   ├── controllers/            # auth, product, cart, order, ai controllers
│   ├── data/seedCatalog.js     # 20 curated ₹-priced products
│   ├── middleware/             # verifyToken, isAdmin, errorHandler
│   ├── models/                 # Mongoose User, Product, Order schemas
│   ├── routes/                 # /api/auth, /api/products, /api/cart, /api/orders, /api/ai
│   └── services/dataStore.js   # Unified MongoDB + built-in demo store adapter
├── netlify/functions/api.js    # Netlify Serverless adapter wrapping Express
├── netlify.toml                # Netlify build, redirects (/api/* -> function), and SPA routing
├── package.json                # Root dependencies for Netlify function bundling
└── README.md
```

---

## 🛠️ Local Development

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Optional Environment Configuration
Create `server/.env` from `server/.env.example`:
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
GEMINI_API_KEY=
```
*(If you skip `.env`, the server automatically runs with the built-in seeded demo store.)*

### 3. Run Backend & Frontend
Terminal 1 (Backend on `http://localhost:5000`):
```bash
npm run dev:server
```
Terminal 2 (Frontend on `http://localhost:3000`):
```bash
npm run dev:client
```

---

## 🚀 Deploy to GitHub & Netlify

### Step 1: Push to GitHub
Create an empty repository on GitHub (e.g., `shopzone-ecommerce`), then run inside `shopzone-ecommerce/`:
```bash
git remote add origin https://github.com/<YOUR_USERNAME>/shopzone-ecommerce.git
git push -u origin main
```

### Step 2: Deploy on Netlify
1. Log in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
2. Choose **GitHub** and select your `shopzone-ecommerce` repository.
3. Netlify automatically detects `netlify.toml`:
   - **Build command**: `npm --prefix client install && npm --prefix client run build`
   - **Publish directory**: `client/dist`
   - **Functions directory**: `netlify/functions`
4. *(Recommended for persistent database & Gemini AI)* Under **Site configuration → Environment variables**, add:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a long random string for signing JWTs
   - `GEMINI_API_KEY` — optional Google Gemini API key for live LLM recommendations
5. Click **Deploy site** — your frontend (`/*`) and full-stack REST APIs (`/api/*`) will go live on one HTTPS URL!
