# JuiceTech – University Viva & Defense Guide

**Subject:** INT252 – Web App Development with ReactJS  
**University:** Lovely Professional University  
**Student:** 3rd-Year B.Tech CSE  

This guide contains **30+ targeted university viva questions and concise, confident answers** covering all six units of your React.js syllabus and your **JuiceTech** project implementation.

---

## SECTION 1: REACT FUNDAMENTALS & VIRTUAL DOM (UNIT I)

### Q1. What is React and why did you choose it over vanilla JavaScript or Multi-Page Applications (MPAs)?
> **Answer:**  
> React is an open-source JavaScript library developed by Meta for building declarative, component-based user interfaces.  
> Unlike traditional MPAs where every navigation triggers a full browser reload and DOM reconstruction, React powers Single Page Applications (SPAs). It loads a single HTML page once and dynamically swaps views via client-side routing (`react-router-dom`), delivering an app-like experience with higher speed and modular, reusable code.

### Q2. What is the Virtual DOM and how does the Reconciliation process work?
> **Answer:**  
> The Virtual DOM (VDOM) is a lightweight JavaScript object representation of the real browser DOM kept in memory.  
> 1. When component state changes, React creates a new Virtual DOM tree.  
> 2. It compares the new tree with the previous Virtual DOM tree using a diffing algorithm (the **Reconciliation** process).  
> 3. Rather than re-rendering the whole page, React calculates the minimal set of changes and efficiently updates only those specific nodes in the real DOM.

### Q3. Why are `key` props necessary when rendering arrays in React?
> **Answer:**  
> Keys help React identify which items in an array have changed, been added, or removed during reconciliation.  
> Without stable keys (like `juice._id`), React cannot reliably track item identity between renders, leading to unnecessary re-renders of the entire list and subtle UI state bugs.

### Q4. What is JSX? Does the browser understand JSX directly?
> **Answer:**  
> JSX stands for JavaScript XML. It is a syntactic sugar that allows us to write HTML-like structures directly inside JavaScript files.  
> Browsers **cannot** execute JSX directly. During build time, tools like Vite and Babel compile JSX into standard `React.createElement()` JavaScript function calls.

---

## SECTION 2: COMPONENT DESIGN, PROPS & STYLING (UNIT II)

### Q5. What is the difference between Props and State?
> **Answer:**  
> - **Props (Properties):** Immutable data passed down from a parent component to a child component (unidirectional data flow). A child cannot modify its own props. Example: passing `variant="primary"` to `<Button />`.  
> - **State:** Mutable, reactive data managed internally within a component using `useState`. When state changes, the component re-renders. Example: selected bottle size in `<JuiceCard />`.

### Q6. What does "Lifting State Up" mean? Where is it implemented in JuiceTech?
> **Answer:**  
> Lifting state up means moving shared state to the closest common ancestor when two or more sibling components need access to the same data.  
> In JuiceTech, individual bottle size selections occur inside `<JuiceCard />`, but when the user clicks "Add to Planner", the selected juice data is lifted into `PlannerContext` so `<Navbar />` (cart counter) and `<Planner />` (summary) can both access it.

### Q7. What is Component Composition? How did you use it?
> **Answer:**  
> Component composition is the pattern of building complex components by combining simpler, specialized components using the `{children}` prop.  
> In JuiceTech, components like `<Card>`, `<Modal>`, and `<Alert>` act as composition wrappers, allowing any JSX content to be placed inside them without modifying the container logic.

### Q8. Why did you use Tailwind CSS for styling?
> **Answer:**  
> Tailwind CSS provides a utility-first styling approach. Instead of writing separate CSS files with naming conflicts, we compose pre-defined utility classes directly in JSX. It ensures:  
> 1. Responsive mobile-first breakpoints (`sm:`, `md:`, `lg:`).  
> 2. Zero dead CSS during production bundling through PostCSS purging.  
> 3. Consistent design tokens (e.g., our custom emerald green `brand` and orange `citrus` color palette).

---

## SECTION 3: REACT HOOKS & PERFORMANCE (UNIT III)

### Q9. What are the Rules of Hooks in React?
> **Answer:**  
> 1. **Only call hooks at the top level:** Do not call hooks inside loops, conditions, or nested functions. This ensures hooks execute in the exact same order on every render.  
> 2. **Only call hooks from React function components or custom hooks:** Never call hooks from standard regular JavaScript functions.

### Q10. Explain `useEffect` and the role of its dependency array.
> **Answer:**  
> `useEffect` manages side effects in functional components (such as API calls, subscriptions, timers, or DOM manipulation).  
> - **No dependency array:** Effect runs after every single render.  
> - **Empty array `[]`:** Effect runs once when the component mounts.  
> - **Array with variables `[token]`:** Effect runs only when one of those dependencies changes.

### Q11. What is an Effect Cleanup function and why is it important?
> **Answer:**  
> An effect cleanup function is a function returned from `useEffect`. React calls it before unmounting the component and before re-running the effect on dependency change.  
> In our custom hook `useDebounce.js`, the cleanup function executes `clearTimeout(handler)`. This prevents memory leaks and cancels pending timer executions if the user continues typing.

### Q12. What is the difference between `useMemo` and `useCallback`?
> **Answer:**  
> - **`useMemo`:** Caches the *result* of a calculation. In `src/context/PlannerContext.jsx`, we use `useMemo` to recalculate monthly totals only when items or delivery frequency change.  
> - **`useCallback`:** Caches a *function definition* between renders so child components receiving the function as a prop do not re-render unnecessarily due to new function references.

### Q13. Why did you create custom hooks like `useAuth`, `usePlanner`, and `useDebounce`?
> **Answer:**  
> Custom hooks allow us to extract and reuse stateful logic across multiple components without duplicating code.  
> For instance, `useDebounce` isolates search throttling, while `useAuth` provides clean access to user authentication without repeating `useContext(AuthContext)` in every component.

---

## SECTION 4: FORM HANDLING & VALIDATION (UNIT IV)

### Q14. What is the difference between Controlled and Uncontrolled Components?
> **Answer:**  
> - **Controlled Component:** Form inputs where the value is bound to React state and updated via an `onChange` handler (`<input value={email} onChange={...} />`). React is the single source of truth.  
> - **Uncontrolled Component:** Form inputs where the DOM itself maintains the internal state, accessed imperatively using a `useRef()`.  
> JuiceTech uses **controlled components** for forms to guarantee immediate validation feedback.

### Q15. Why did you use Zod for schema validation?
> **Answer:**  
> Zod is a TypeScript/JavaScript schema declaration and validation library.  
> Instead of writing brittle manual `if/else` checks, Zod allows us to define declarative schemas (`registerSchema`, `loginSchema`, `plannerCheckoutSchema`). It automatically validates email format, string lengths, and complex rules like ensuring password matches confirm-password using `.refine()`.

---

## SECTION 5: CLIENT-SERVER COMMUNICATION & SERVER STATE (UNIT V)

### Q16. Why use TanStack React Query instead of just `useEffect` and `fetch`?
> **Answer:**  
> While raw `useEffect` can fetch data, it lacks production capabilities. TanStack React Query provides:  
> 1. **Automatic Caching & Deduplication:** Avoids redundant network calls for identical queries.  
> 2. **Stale-While-Revalidate:** Instantly serves cached data while background-refreshing fresh records.  
> 3. **Built-in Status Flags:** Provides `isLoading`, `isError`, and `data` out of the box.  
> 4. **Query Invalidation:** When a mutation occurs (like creating a subscription), `queryClient.invalidateQueries()` automatically refreshes dependent components.

### Q17. What is the difference between Client State and Server State?
> **Answer:**  
> - **Client State:** Ephemeral UI state owned entirely by the browser (modal open/closed toggles, active filter tabs, form input drafts). Managed via `useState` or Context API.  
> - **Server State:** Asynchronous data persisted on the remote database (juice inventory, user orders, subscription records). It can change out-of-band by other users, requires network requests, and is best managed via React Query.

### Q18. How do Axios Interceptors work in JuiceTech?
> **Answer:**  
> In `src/services/api.js`, we configured an Axios request interceptor that inspects `localStorage` for `juicetech_token`. If present, it automatically injects the `Authorization: Bearer <token>` HTTP header into every outgoing request, ensuring private backend routes are authorized seamlessly.

---

## SECTION 6: ROUTING & GLOBAL STATE MANAGEMENT (UNIT VI)

### Q19. How does Client-Side Routing work with React Router DOM?
> **Answer:**  
> React Router intercepts link clicks and uses the HTML5 History API (`pushState`) to update the browser URL without requesting a new HTML file from the server. The `<Routes>` component matches the new URL pathname against declared `<Route>` elements and swaps the active view component inside `<main>`.

### Q20. How is the ProtectedRoute component implemented in your project?
> **Answer:**  
> In `src/components/layout/ProtectedRoute.jsx`:  
> 1. It accesses `isAuthenticated` and `isAdmin` from `useAuth()`.  
> 2. If the user is unauthenticated, it returns `<Navigate to="/login" state={{ from: location }} replace />`.  
> 3. If an admin-only route is requested by a standard customer, it redirects to `/dashboard`.  
> 4. If authorized, it renders the protected `{children}`.

### Q21. When should you use Context API vs Redux Toolkit?
> **Answer:**  
> - **Context API:** Best for low-frequency, application-wide state such as current authenticated user session, theme, or localized cart/planner state.  
> - **Redux Toolkit (RTK):** Best for complex global state with frequent updates, predictable unidirectional data flows, undo/redo capabilities, or large multi-developer codebases.  
> In JuiceTech, we use **Context API** for Auth and Planner, and an isolated **Redux Toolkit slice** (`rewardsSlice`) to demonstrate actions, reducers, and selectors for our syllabus evaluation.

### Q22. Explain the Redux Data Flow: Store, Slice, Action, Dispatch, and Selector.
> **Answer:**  
> 1. **Store:** The single centralized source of truth (`src/redux/store.js`).  
> 2. **Slice:** A module defined using `createSlice()` that packages the initial state, actions, and reducers together (`src/redux/rewardsSlice.js`).  
> 3. **Action:** A plain JavaScript object with a `type` and `payload` describing what occurred.  
> 4. **Dispatch:** A function (`useDispatch()`) that sends actions to the Redux store.  
> 5. **Reducer:** A pure function that specifies how the state changes in response to an action.  
> 6. **Selector:** A function (`useSelector()`) used by components to read specific slices of state.

### Q23. What is Zustand and how does it compare to Redux?
> **Answer:**  
> Zustand is a lightweight, modern state management library. Unlike Redux, it requires no boilerplate, no Providers wrapping the app, and relies on simple hook-based stores created with `create()`. It is faster to set up than Redux while avoiding the re-render cascading sometimes found in large Context API implementations.

---

## SECTION 7: JUICETECH PROJECT & BACKEND ARCHITECTURE

### Q24. What are the key models in your MongoDB backend?
> **Answer:**  
> We implemented 5 Mongoose schemas in `backend/models/`:  
> 1. **User:** Full name, email, bcrypt-hashed password, role (`customer`/`admin`), and wallet balance.  
> 2. **Juice:** Name, category, description, basePrice, sizes, nutrition profile, and stock.  
> 3. **Subscription:** References User and Juices, frequency (`Daily`, `Alternate Days`, etc.), delivery slot, and monthly total.  
> 4. **Order:** Daily dispatch records, delivery address, status (`Scheduled`, `Out for Delivery`, `Delivered`).  
> 5. **Transaction:** Audit ledger of simulated wallet credits and subscription debits.

### Q25. How is user authentication secured in JuiceTech?
> **Answer:**  
> 1. **Password Hashing:** Passwords are never stored in plain text; Mongoose `pre('save')` hooks hash them with `bcryptjs` and 10 salt rounds.  
> 2. **JWT Tokens:** On valid login, the server signs a JSON Web Token containing the user's ID and role with a secret key.  
> 3. **Middleware:** `backend/middleware/auth.js` verifies the token on incoming requests and restricts admin routes via `adminOnly`.

### Q26. How does your Juice Planner calculate prices and discounts?
> **Answer:**  
> In `src/utils/calculations.js`:  
> 1. Individual bottle price = `basePrice * sizeMultiplier` (0.8 for 250ml, 1.0 for 500ml, 1.8 for 1L).  
> 2. Per-delivery subtotal = `items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)`.  
> 3. Monthly total = `dailySubtotal * frequencyDays` (30 for Daily, 22 for Workdays, 15 for Alternate).  
> 4. Subscription Discount: 10% discount for Daily subscribers, 7% for Workdays, and 5% for Alternate Days.

### Q27. What is the Academic Digital Wallet in JuiceTech?
> **Answer:**  
> It is an educational simulated payment ledger (`/wallet`). It allows students and professors to test auto-deductions during subscription creation and simulate wallet top-ups (+₹500, +₹1000) without integrating real banking payment gateways or processing actual money.

---

## SECTION 8: SUPABASE & POSTGRESQL DATABASE PERSISTENCE

### Q28. What is Supabase and why did we integrate it into JuiceTech?
> **Answer:**  
> Supabase is an open-source Backend-as-a-Service (BaaS) built on enterprise-grade **PostgreSQL**. We integrated Supabase to provide persistent cloud storage for all JuiceTech details:
> 1. User accounts & delivery profiles (`profiles` table).
> 2. Complete cold-pressed juice catalogue (`juices` table).
> 3. Active & paused customer subscriptions (`subscriptions` table).
> 4. Daily recurring delivery orders (`orders` table).
> 5. Digital wallet recharge & deduction ledger (`transactions` table).

### Q29. How does PostgreSQL relational design work in JuiceTech?
> **Answer:**  
> We created 5 relational PostgreSQL tables with primary keys, foreign key constraints, and JSONB columns:
> - `subscriptions` has `user_id` referencing `profiles(id) ON DELETE CASCADE`.
> - `orders` has `user_id` referencing `profiles(id)` and `subscription_id` referencing `subscriptions(id)`.
> - `transactions` has `user_id` referencing `profiles(id)` to audit all credits and debits.
> - We store flexible sub-entities (such as juice nutritional macros and bottle sizes) using PostgreSQL's native high-performance `JSONB` data type.

### Q30. What is Row Level Security (RLS) in Supabase?
> **Answer:**  
> Row Level Security (RLS) is a PostgreSQL security feature enabled via `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`. It allows us to define fine-grained SQL policies controlling which users can SELECT, INSERT, UPDATE, or DELETE rows based on authentication context. For our academic viva, permissive open policies are configured so reviewers can inspect live data from any browser session.

### Q31. What happens if the internet is down during a university viva?
> **Answer:**  
> JuiceTech is built with **Zero-Breakage Graceful Fallback**:
> 1. The backend automatically probes `isSupabaseReady()`.
> 2. If Supabase cloud credentials are absent or internet is interrupted, the Express controllers and frontend automatically switch to an in-memory/mock store pre-populated with identical cold-pressed blends and demo accounts.
> 3. The platform never crashes, exhibits blank screens, or hangs on network timeouts.

### Q32. What is the difference between direct client-side Supabase and Express backend integration?
> **Answer:**  
> In JuiceTech, we support both paradigms:
> 1. **Client-side SDK (`@supabase/supabase-js`):** In `src/services/supabaseClient.js`, enabling direct queries and real-time database listeners from React components.
> 2. **Express Backend Mediation:** In `backend/config/supabase.js`, where our Node/Express REST API securely validates payloads, signs JWT tokens, executes business logic (e.g. debiting wallet upon order creation), and commits transactions to Supabase PostgreSQL.

---

*Keep this guide open during your project viva for rapid, well-structured answers.*

