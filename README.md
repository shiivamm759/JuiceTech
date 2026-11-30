# JuiceTech – Fruit Juice Subscription Platform

> **University Subject:** INT252 – Web App Development with ReactJS  
> **Institution:** Lovely Professional University (LPU)  
> **Student Program:** 3rd-Year B.Tech Computer Science & Engineering  
> **Technology Stack:** React.js, Vite, Tailwind CSS, React Router DOM, Context API, TanStack React Query, Zod, Redux Toolkit, Node.js, Express.js, MongoDB Atlas (with offline mock fallback).

---

## 🍹 Project Overview

**JuiceTech** is a modern, full-stack fruit juice subscription web application engineered specifically for the university curriculum of **INT252**. It allows customers to browse organic cold-pressed juices, construct custom subscription boxes with bottle sizing and frequency schedules, track daily morning doorstep deliveries, top-up a simulated academic digital wallet, and earn eco-points by recycling glass bottles.

It also features a dedicated **Admin Operations Center** for inventory recipe CRUD, customer subscription monitoring, and dispatch management.

---

## 🌟 Key Highlights & Modules

1. **Homepage (`/`)**:
   - Modern hero section with the tagline: *"Freshness Delivered, Your Way."*
   - Featured seasonal cold-pressed blends with live ratings.
   - 3-Step visual guide on *"How JuiceTech Works"*.
   - Subscription perks & verified student reviews.

2. **Juice Catalogue (`/juices`)**:
   - Instant search with custom `useDebounce` hook.
   - Category filtering: *Detox Greens, Immunity Citrus, Energy Boosters, Pure Fruit, Protein & Recovery*.
   - Sorting by Price (Low to High, High to Low) and Customer Rating.
   - Dynamic product cards with bottle size selector pills and instant price calculation.

3. **Dynamic Product Details (`/juices/:id`)**:
   - Dynamic route parameter extraction using React Router's `useParams()`.
   - Complete nutritional breakdown (Calories, Carbs, Protein, Vitamin C, Natural Sugar).
   - Ingredients list and target health benefit indicators.
   - Interactive quantity adjuster and direct "Add to Box" integration.

4. **Interactive Juice Planner (`/planner`)**:
   - Multi-item custom box builder with quantity controls (`+` / `-`).
   - Bottle sizing (`250ml`, `500ml`, `1000ml`) with scaling multiplier formulas.
   - Delivery frequency scheduler: *Daily (10% off), Mon-Fri Workdays (7% off), Alternate Days (5% off), Weekly (5% off)*.
   - Preferred dawn delivery time slot picker (`6:00 AM - 8:00 AM`).
   - Derived live price calculation using `useMemo` and Array `reduce()`.
   - Zod schema-validated delivery address form and direct API submission.

5. **Customer Dashboard (`/dashboard`)**:
   - Key metric summary cards: Active Plans, Upcoming Drops, Delivered Orders, and Wallet Balance.
   - Active recurring plans overview with quick-manage shortcuts.
   - Recent morning deliveries table with live shipment status badges.

6. **Subscription Management (`/subscriptions`)**:
   - Complete subscription lifecycle: **Pause**, **Resume**, or **Cancel** recurring plans.
   - Real-time TanStack React Query cache invalidation upon status mutations.
   - Confirmation modals with accessible keyboard (Escape) listeners.

7. **Simulated Academic Digital Wallet (`/wallet`)**:
   - Real-time balance tracker and credit/debit totals.
   - Fast-recharge preset buttons (`+₹500`, `+₹1000`, `+₹2000`) for academic demonstration.
   - Chronological transaction audit ledger with post-balance logging.

8. **Admin Operations Center (`/admin`)**:
   - Protected route restricted to users with `role: 'admin'`.
   - Product Management: Add new cold-pressed juice modal, edit pricing/stock, and delete recipes.
   - Overview of all platform customer subscriptions.
   - Delivery dispatch status controller (`Scheduled` -> `Out for Delivery` -> `Delivered`).

9. **INT252 Syllabus Redux Toolkit Showcase (`/redux-demo`)**:
   - Dedicated demonstration fulfilling INT252 Unit VI global state management requirements.
   - Glass bottle recycling eco-points and daily streak rewards counter.
   - Demonstrates RTK store configuration, `createSlice()`, actions, `useDispatch()`, and `useSelector()`.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 1. Installation
In the project root directory, install frontend and backend dependencies:
```bash
# Install frontend packages
npm install

# Install backend packages
cd backend && npm install && cd ..
```

### 2. Configure Supabase Cloud Backend (Optional, Recommended for Persistence)
JuiceTech includes a dedicated **1-Click SQL Setup** for Supabase (PostgreSQL):
1. Create a free project on [supabase.com](https://supabase.com).
2. In your Supabase Dashboard, open the **SQL Editor** from the left navigation.
3. Open [`supabase/schema.sql`](supabase/schema.sql), copy the entire SQL script, paste it into the SQL Editor, and click **Run**.
   - This creates all 5 tables (`profiles`, `juices`, `subscriptions`, `orders`, `transactions`), enables RLS, and seeds initial data!
4. Go to **Project Settings -> API** and copy your **Project URL** and **anon public key**.
5. Paste them into `.env` (or `backend/.env`):
   ```env
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your-anon-public-key
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
*(Note: If Supabase credentials are not provided or if running in an offline environment, JuiceTech automatically activates an in-memory fallback store with full mock data so the app always functions smoothly!)*

### 3. Start the Application
You can run the backend and frontend simultaneously:

**Single Command (Recommended):**
```bash
npm start
# or
npm run dev:all
```

**Or in separate terminals:**

**Terminal 1: Start Express Backend**
```bash
npm run server
```
*Backend runs on `http://localhost:5001` (health check: `http://localhost:5001/api/health`).*  

**Terminal 2: Start Vite Frontend**
```bash
npm run dev
```
*Frontend runs on `http://localhost:5173` with instant Hot Module Replacement (HMR).*

---

## 🔑 Demo Test Credentials (1-Click Viva Login)

For university presentation and viva demonstration, pre-configured accounts are available:

| Role | Email | Password | Features Accessible |
| :--- | :--- | :--- | :--- |
| **Demo Student** | `student@juicetech.com` | `student123` | Catalogue, Planner, Dashboard, Subscriptions, Wallet, Orders |
| **Demo Admin** | `admin@juicetech.com` | `admin123` | All customer features + Admin Portal (`/admin`), Product CRUD, Dispatch |

*(Tip: On the `/login` page, you can click the **"Demo Student"** or **"Demo Admin"** quick-fill buttons to populate credentials instantly!)*

---

## 📁 Project Architecture

```
juiceReactProject/
├── package.json              # Frontend scripts & dependencies
├── vite.config.js            # Vite bundler & backend proxy config (port 5001)
├── tailwind.config.js        # Fresh emerald & citrus color palette
├── index.html                # Single Page Application HTML root
├── REACT_SYLLABUS_MAPPING.md # Line-by-line mapping of all 6 syllabus units
├── VIVA_GUIDE.md             # 30+ university viva questions & answers
│
├── src/
│   ├── assets/               # Photographic assets
│   ├── components/
│   │   ├── common/           # Button, Input, Card, Modal, Badge, Alert, LoadingSpinner
│   │   ├── layout/           # Navbar, Footer, Sidebar, ProtectedRoute
│   │   └── products/         # JuiceCard, JuiceFilters, NutritionBadge
│   ├── context/
│   │   ├── AuthContext.jsx   # Global session state & JWT management (Unit VI)
│   │   └── PlannerContext.jsx# Custom box planner state & derived totals (Unit III)
│   ├── hooks/
│   │   ├── useAuth.js        # Auth hook
│   │   ├── usePlanner.js     # Planner hook
│   │   └── useDebounce.js    # Search debouncing with effect cleanup (Unit III)
│   ├── pages/
│   │   ├── Home.jsx          # Hero, featured drinks, how it works, reviews
│   │   ├── Juices.jsx        # Catalogue with search, category tabs & sorting
│   │   ├── JuiceDetails.jsx  # Route: /juices/:id with nutrition specs
│   │   ├── Planner.jsx       # Route: /planner interactive box builder
│   │   ├── Login.jsx         # Controlled form with Zod validation
│   │   ├── Register.jsx      # Multi-field signup with password match refine
│   │   ├── Dashboard.jsx     # Customer dashboard with KPI cards
│   │   ├── Subscriptions.jsx # Pause, resume, and cancel subscriptions
│   │   ├── Orders.jsx        # Order delivery history & drop addresses
│   │   ├── Wallet.jsx        # Academic digital wallet with test top-ups
│   │   ├── Admin.jsx         # Operations console for product CRUD
│   │   └── ReduxDemo.jsx     # Redux Toolkit Eco-Rewards showcase
│   ├── redux/
│   │   ├── store.js          # Redux Toolkit store setup
│   │   └── rewardsSlice.js   # Slice with actions, reducers, and selectors
│   ├── services/
│   │   └── api.js            # Axios client with JWT request interceptor
│   ├── utils/
│   │   ├── calculations.js   # Functional array programming (map, filter, reduce)
│   │   └── validators.js     # Zod schema definitions
│   ├── App.jsx               # React Router DOM configuration
│   ├── main.jsx              # App entrypoint (QueryClient, Redux, Context)
│   └── index.css             # Tailwind base & custom utility styles
│
└── backend/
    ├── package.json          # Express, Mongoose, JWT, bcryptjs
    ├── server.js             # Express entrypoint mounting modular routes
    ├── seed.js               # MongoDB database population script
    ├── .env.example          # Environment variable template
    ├── config/
    │   └── db.js             # Mongoose connection with graceful fallback
    ├── models/
    │   ├── User.js           # Customer & Admin user schema
    │   ├── Juice.js          # Product recipe schema
    │   ├── Subscription.js   # Recurring plan schema
    │   ├── Order.js          # Delivery shipment schema
    │   └── Transaction.js    # Digital wallet transaction schema
    ├── controllers/          # Business logic handlers & mockStore
    ├── middleware/
    │   └── auth.js           # JWT verification & admin guard
    └── routes/               # Modular Express REST API routes
```

---

## 🎓 Academic Syllabus Compliance

This project directly demonstrates all 6 units of **INT252 (Web App Development with ReactJS)**:
- **Unit I:** Functional JavaScript (ES6+, `map`, `filter`, `reduce`, immutability), Virtual DOM, Reconciliation.
- **Unit II:** Functional components, props-driven reusability, component composition, and responsive Tailwind CSS.
- **Unit III:** `useState`, `useEffect` with cleanup, `useContext`, `useMemo` for derived price calculation, and custom hooks (`useDebounce`).
- **Unit IV:** Controlled components and client-side schema validation using **Zod**.
- **Unit V:** REST API integration using **Axios interceptors** and **TanStack React Query** for server state caching and mutation handling.
- **Unit VI:** Client-side routing with **React Router DOM v6** (nested routes, dynamic `useParams()`, protected routes), **Context API**, and an isolated **Redux Toolkit** slice.

See [REACT_SYLLABUS_MAPPING.md](REACT_SYLLABUS_MAPPING.md) and [VIVA_GUIDE.md](VIVA_GUIDE.md) for full academic details.
