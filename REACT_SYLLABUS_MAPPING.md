# INT252: Web App Development with ReactJS – Syllabus Implementation Mapping

**University:** Lovely Professional University (LPU)  
**Program:** 3rd-Year B.Tech Computer Science & Engineering  
**Course Code:** INT252  
**Project:** JuiceTech – Fruit Juice Subscription Platform  

This document provides a line-by-line academic mapping demonstrating how all six units of the INT252 syllabus are implemented within the **JuiceTech** React.js application.

---

## UNIT I – Refreshing JavaScript and React Fundamentals

### 1. Modern JavaScript (ES6+) Concepts
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Arrow Functions** | `src/utils/calculations.js`, `src/context/PlannerContext.jsx` | Concise syntax for pure calculation functions: `const calculateBottlePrice = (basePrice, volume) => ...` |
| **let and const** | Throughout entire codebase | Block-scoped variable declarations (`const` by default, `let` for accumulator loops and reassignments). |
| **Array map()** | `src/pages/Juices.jsx`, `src/components/layout/Navbar.jsx` | Transforming product arrays into JSX elements: `{processedJuices.map((juice) => <JuiceCard key={juice._id} juice={juice} />)}` |
| **Array filter()** | `src/utils/calculations.js:52-60` | Filtering juices by category and search queries without mutating the original catalogue array. |
| **Array reduce()** | `src/utils/calculations.js:28-35` | Aggregating per-delivery order subtotals and monthly totals: `items.reduce((total, item) => total + (item.unitPrice * item.quantity), 0)` |
| **Destructuring** | `src/components/products/JuiceCard.jsx`, `src/context/AuthContext.jsx` | Extracting props and state properties: `const { user, isAuthenticated, logout } = useAuth();` |
| **Spread Operator (`...`)** | `src/context/PlannerContext.jsx`, `src/controllers/authController.js` | Maintaining immutable state when updating arrays or objects: `[...prevItems, newItem]` and `{ ...prev, walletBalance: newBalance }` |
| **Rest Operator (`...props`)** | `src/components/common/Button.jsx`, `src/components/common/Input.jsx` | Collecting variable remaining props passed to reusable UI components and forwarding them to native DOM elements. |
| **ES Modules (`import`/`export`)** | Standard in all files | Modular JavaScript architecture using `import` and named/default `export`. |
| **Immutability & Pure Functions** | `src/utils/calculations.js` | Functions return new data without mutating inputs. State updates create shallow copies rather than in-place edits. |
| **Referential Equality** | `src/context/PlannerContext.jsx` | React checks reference changes `prev !== next` to decide when to re-render. State is always cloned to trigger re-renders properly. |

### 2. React Fundamentals & Architecture
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Single Page Application (SPA)** | `index.html`, `src/App.jsx` | Client-side routing with `react-router-dom`; single HTML entry point without browser page reloads. |
| **Declarative UI** | `src/pages/Planner.jsx` | UI reflects state declarations: `items.length === 0 ? <EmptyState /> : <ItemsList />` rather than manual imperative DOM manipulation. |
| **Component Architecture** | `src/components/` | Modular component breakdown into `common/`, `layout/`, `products/`, and `pages/`. |
| **Vite Development Tooling** | `vite.config.js`, `package.json` | High-performance ES-module bundler with Fast Refresh (HMR) and backend proxy routing. |
| **JSX Syntax & Expressions** | Throughout all `.jsx` files | Embedding JavaScript expressions inside tags using `{expression}` syntax. |
| **Virtual DOM & Reconciliation** | Diffing in React 18 engine | Component renders produce virtual tree descriptors; React fiber reconciler applies minimal DOM mutations via keys (`key={juice._id}`). |

---

## UNIT II – Component Design and Styling

### 1. Component Design & Composition
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Functional Components** | All components in `src/` | Modern React functional paradigm with JSX return values. |
| **Props & Reusability** | `src/components/common/Button.jsx` | Customization via props: `variant`, `size`, `isLoading`, `icon`, `onClick`. |
| **Component Composition** | `src/components/common/Card.jsx`, `src/components/common/Modal.jsx` | Using `{children}` prop to wrap variable content inside shared containers. |
| **Conditional Rendering** | `src/pages/Dashboard.jsx`, `src/pages/Juices.jsx` | Dynamic rendering using ternary operators (`condition ? <A /> : <B />`) and logical AND (`&&`). |
| **Lifting State Up** | `src/components/products/JuiceCard.jsx` -> `src/context/PlannerContext.jsx` | Bottle size selection happens locally, but adding to plan lifts the item data to global Planner state. |
| **Component Responsibility** | `src/components/products/JuiceFilters.jsx` | Separation of concerns: Filter component handles search/sort UI; parent page handles data queries. |

### 2. Styling with Tailwind CSS
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Utility-First Styling** | `src/index.css`, `tailwind.config.js` | Direct class composition: `bg-brand-600 text-white rounded-2xl shadow-sm hover:shadow-md`. |
| **Custom Theme & Palette** | `tailwind.config.js` | Configured fresh emerald green (`brand`), warm orange (`citrus`), and cream backgrounds. |
| **Responsive Design** | All pages | Mobile-first breakpoints: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, mobile hamburger drawer vs desktop navbar. |
| **Semantic HTML & Accessibility** | `src/components/layout/Navbar.jsx`, `Footer.jsx` | Semantic tags `<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>`, and `aria-hidden` attributes. |

---

## UNIT III – States, Events, and Hooks

### 1. States and Events
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **useState Hook** | `src/pages/Juices.jsx`, `src/pages/Login.jsx` | Managing local reactive component state: `const [search, setSearch] = useState('');` |
| **Event Handling** | `src/pages/Planner.jsx` | Form submissions `onSubmit={(e) => handleCheckout(e)}`, button clicks `onClick={handleAddToPlanner}`. |
| **State Batching** | `src/pages/Login.jsx` | React 18 automatic batching: multiple state updates inside async handlers trigger a single re-render. |
| **Derived State** | `src/utils/calculations.js`, `src/context/PlannerContext.jsx` | Computing daily price and monthly discounts dynamically from state instead of storing redundant state variables. |

### 2. Hooks and Performance Optimization
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **useEffect & Cleanup** | `src/hooks/useDebounce.js` | Delayed search execution with timer cleanup: `return () => clearTimeout(handler);` prevents memory leaks. |
| **useContext** | `src/context/AuthContext.jsx`, `src/context/PlannerContext.jsx` | Direct global state consumption across deep component hierarchies without prop drilling. |
| **useMemo** | `src/context/PlannerContext.jsx`, `src/pages/Juices.jsx` | Memoizes costly monthly calculations and filtered product lists: recalculates only when inputs change. |
| **useCallback** | Component memoization | Stabilizing event handler references across child re-renders. |
| **Custom Hooks** | `src/hooks/useDebounce.js`, `useAuth()`, `usePlanner()` | Encapsulating reusable stateful logic into custom hook functions following React rules of hooks. |

---

## UNIT IV – Form Handling and Validation

| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Controlled Components** | `src/pages/Login.jsx`, `src/pages/Register.jsx` | Form inputs driven by React state: `<input value={email} onChange={(e) => setEmail(e.target.value)} />` |
| **Schema Validation with Zod** | `src/utils/validators.js` | Declarative schemas (`registerSchema`, `loginSchema`, `plannerCheckoutSchema`) enforcing email format, password min-length, and match refines. |
| **Client-Side Error Handling** | `src/pages/Register.jsx` | Parsing Zod issues (`result.error.issues`) and displaying real-time feedback below each input field. |
| **Accessible Forms** | `src/components/common/Input.jsx` | Associated `<label htmlFor={id}>`, placeholder texts, and visual red-border error states. |

---

## UNIT V – Client-Server Communication

| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **REST API Principles** | `backend/routes/` | Standard HTTP verbs: `GET /api/juices`, `POST /api/subscriptions`, `PATCH /api/subscriptions/:id/status`, `DELETE /api/juices/:id`. |
| **Axios with Interceptors** | `src/services/api.js` | Automatic attachment of JWT `Authorization: Bearer <token>` on all outbound HTTP requests. |
| **TanStack React Query** | `src/pages/Juices.jsx`, `src/pages/Dashboard.jsx` | Declarative data fetching: `useQuery({ queryKey: ['juices'], queryFn: ... })` with background caching and stale time. |
| **React Query Mutations** | `src/pages/Planner.jsx`, `src/pages/Subscriptions.jsx` | `useMutation` for creating subscriptions and updating statuses with automated query cache invalidation (`invalidateQueries`). |
| **Cloud Persistence (Supabase / PostgreSQL)** | `src/services/supabaseClient.js`, `backend/config/supabase.js`, `supabase/schema.sql` | Full PostgreSQL persistence for users, catalog, subscriptions, orders, and wallet ledger with Row Level Security (RLS). |
| **Loading / Error / Empty States** | Throughout pages | `<LoadingSpinner />` when fetching, `<Alert type="error" />` on failure, and friendly empty views when data is 0. |
| **Client State vs Server State** | Academic architecture | Client state (UI modals, cart inputs) lives in React `useState`/Context; Server state (products, orders) lives on backend and is synchronized via React Query. |

---

## UNIT VI – Routing and Global State Management

### 1. Client-Side Routing (React Router DOM v6)
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Route Configuration** | `src/App.jsx` | Declarative `<Routes>` and `<Route path="..." element={<Component />} />`. |
| **Dynamic Routes** | `src/App.jsx`, `src/pages/JuiceDetails.jsx` | Parameterized path `/juices/:id` accessed in component via `useParams()`. |
| **Query Parameters** | `src/pages/Juices.jsx` | Synchronizing category filter with URL query string: `useSearchParams()`. |
| **Protected Routes** | `src/components/layout/ProtectedRoute.jsx` | Guards `/dashboard`, `/subscriptions`, `/orders`, `/wallet`, and checks `isAdmin` for `/admin`. |
| **Navigation & Links** | `src/components/layout/Navbar.jsx` | Active class styling using `<NavLink>` and programmatic redirection via `useNavigate()`. |

### 2. Global State Management & Redux Toolkit
| Concept | Code Location | Demonstration & Academic Explanation |
| :--- | :--- | :--- |
| **Context API** | `src/context/AuthContext.jsx`, `src/context/PlannerContext.jsx` | Shared user session and planner box items across entire component tree. |
| **Redux Store Setup** | `src/redux/store.js` | Central Redux store configured via `configureStore({ reducer: { rewards: rewardsReducer } })`. |
| **Redux Slice Architecture** | `src/redux/rewardsSlice.js` | Modular slice created with `createSlice()`, defining `initialState` and reducer functions. |
| **Dispatching Actions** | `src/pages/ReduxDemo.jsx` | Invoking state transitions: `dispatch(recycleBottles(1))` and `dispatch(checkInStreak())`. |
| **Redux Selectors** | `src/redux/rewardsSlice.js`, `src/pages/ReduxDemo.jsx` | Selecting specific state slices: `useSelector(selectRewards)` with live JSON state display. |
| **Zustand Comparison** | `VIVA_GUIDE.md` | Documented comparison between Context API, Redux Toolkit, and Zustand for viva defense. |

---

*This mapping serves as tangible proof for academic examiners that JuiceTech strictly fulfills every syllabus objective of INT252.*
