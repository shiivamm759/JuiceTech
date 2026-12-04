-- ==============================================================================
-- JUICETECH - FRUIT JUICE SUBSCRIPTION PLATFORM
-- DATABASE SCHEMA FOR SUPABASE (POSTGRESQL)
-- Subject: INT252 - Web App Development with ReactJS
-- Student: Shivam Sharma (Lovely Professional University)
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Navigate to "SQL Editor" on the left menu.
-- 3. Click "New Query", paste the entire contents of this file, and click "Run".
-- 4. All tables, policies, and seed data will be created automatically!
-- ==============================================================================

-- Drop existing tables if re-running (clean reset)
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS juices CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE (Users, Authentication, Wallet & Delivery Address)
-- ------------------------------------------------------------------------------
CREATE TABLE profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT, -- Encrypted / demo password hash
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone TEXT DEFAULT '',
  street TEXT DEFAULT 'LPU Hostel Block 3',
  city TEXT DEFAULT 'Phagwara',
  state TEXT DEFAULT 'Punjab',
  pincode TEXT DEFAULT '144411',
  wallet_balance NUMERIC DEFAULT 500.00,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. JUICES TABLE (Catalogue, Pricing, Nutrition, Ingredients & Stock)
-- ------------------------------------------------------------------------------
CREATE TABLE juices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT,
  category TEXT NOT NULL,
  description TEXT,
  ingredients JSONB DEFAULT '[]'::jsonb,
  sizes JSONB DEFAULT '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
  base_price NUMERIC NOT NULL,
  image TEXT NOT NULL,
  nutrition JSONB DEFAULT '{}'::jsonb,
  benefits JSONB DEFAULT '[]'::jsonb,
  in_stock BOOLEAN DEFAULT TRUE,
  rating NUMERIC DEFAULT 4.8,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. SUBSCRIPTIONS TABLE (Customer Subscription Plans & Schedules)
-- ------------------------------------------------------------------------------
CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  items JSONB DEFAULT '[]'::jsonb,
  frequency TEXT NOT NULL,
  delivery_slot TEXT NOT NULL,
  start_date DATE DEFAULT CURRENT_DATE,
  next_delivery_date DATE DEFAULT (CURRENT_DATE + INTERVAL '1 day'),
  monthly_total NUMERIC NOT NULL,
  discount_applied NUMERIC DEFAULT 10,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. ORDERS TABLE (Daily Recurring Deliveries & Delivery Tracking)
-- ------------------------------------------------------------------------------
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_id TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
  items JSONB DEFAULT '[]'::jsonb,
  delivery_date DATE DEFAULT CURRENT_DATE,
  delivery_slot TEXT NOT NULL,
  status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Out for Delivery', 'Delivered', 'Cancelled')),
  total_amount NUMERIC NOT NULL,
  is_paid BOOLEAN DEFAULT TRUE,
  delivery_address JSONB DEFAULT '{"street": "LPU Hostel Block 3", "city": "Phagwara", "state": "Punjab", "pincode": "144411"}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. TRANSACTIONS TABLE (Digital Wallet Ledger: Credits & Debits)
-- ------------------------------------------------------------------------------
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('credit', 'debit')),
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'Completed',
  balance_after NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. HELPDESK TICKETS TABLE (Customer Support Requests & Admin Reply History)
-- ------------------------------------------------------------------------------
CREATE TABLE helpdesk_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  category TEXT DEFAULT 'Delivery Issue',
  message TEXT NOT NULL,
  status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'Replied', 'Resolved')),
  admin_reply TEXT DEFAULT '',
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. FEEDBACK TABLE (Customer Star Ratings & Reviews)
-- ------------------------------------------------------------------------------
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  category TEXT DEFAULT 'Overall Experience',
  comment TEXT NOT NULL,
  admin_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Configured for open academic demonstration / university viva inspection.
-- ==============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE juices ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE helpdesk_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Permissive development access policies
CREATE POLICY "Allow public read access to juices" ON juices FOR SELECT USING (true);
CREATE POLICY "Allow full access to juices" ON juices FOR ALL USING (true);

CREATE POLICY "Allow full access to profiles" ON profiles FOR ALL USING (true);
CREATE POLICY "Allow full access to subscriptions" ON subscriptions FOR ALL USING (true);
CREATE POLICY "Allow full access to orders" ON orders FOR ALL USING (true);
CREATE POLICY "Allow full access to transactions" ON transactions FOR ALL USING (true);
CREATE POLICY "Allow full access to helpdesk_tickets" ON helpdesk_tickets FOR ALL USING (true);
CREATE POLICY "Allow full access to feedback" ON feedback FOR ALL USING (true);

-- Grant schema and table privileges to Supabase API roles (anon, authenticated, service_role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- ==============================================================================
-- SEED DATA (Cold-Pressed Juices, Users, Plans & Ledger)
-- ==============================================================================

-- Seed Profiles (Admin & Student)
INSERT INTO profiles (id, name, email, password, role, phone, street, city, state, pincode, wallet_balance)
VALUES
  (
    'usr_admin_001',
    'Admin Manager',
    'admin@juicetech.com',
    '$2a$10$hashedAdminPasswordForDemo',
    'admin',
    '+91 98765 43210',
    'JuiceTech HQ, GT Road',
    'Phagwara',
    'Punjab',
    '144411',
    2500.00
  ),
  (
    'usr_student_002',
    'Shivam',
    'student@juicetech.com',
    '$2a$10$hashedStudentPasswordForDemo',
    'customer',
    '+91 98123 45678',
    'LPU Hostel Block 3',
    'Phagwara',
    'Punjab',
    '144411',
    850.00
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Cold-Pressed Juices
INSERT INTO juices (id, name, tagline, category, description, ingredients, sizes, base_price, image, nutrition, benefits, in_stock, rating, is_featured)
VALUES
  (
    'juice_001',
    'Green Detox Booster',
    'Deep cellular cleanse & alkalizing boost',
    'Detox Greens',
    'A crisp, ultra-refreshing blend of freshly harvested organic spinach, English cucumber, crisp green apple, celery, and a zesty twist of lemon and ginger.',
    '["Organic Spinach", "Cucumber", "Green Apple", "Celery", "Fresh Lemon", "Ginger Root"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    130.00,
    'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80',
    '{"calories": 95, "carbs": "21g", "protein": "2.5g", "vitaminC": "90%", "sugar": "14g"}'::jsonb,
    '["Supports liver detox", "Rich in chlorophyll & antioxidants", "Reduces bloating"]'::jsonb,
    TRUE,
    4.9,
    TRUE
  ),
  (
    'juice_002',
    'Citrus Immunity Glow',
    'High-potency Vitamin C shield',
    'Immunity Citrus',
    'Golden Valencia oranges, sweet mandarins, and turmeric root cold-pressed with sweet carrot and a kick of black pepper for maximum curcumin absorption.',
    '["Valencia Orange", "Mandarin", "Baby Carrot", "Fresh Turmeric Root", "Black Pepper"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    120.00,
    'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80',
    '{"calories": 120, "carbs": "27g", "protein": "2g", "vitaminC": "180%", "sugar": "20g"}'::jsonb,
    '["Boosts immune defense", "Radiant skin glow", "Anti-inflammatory power"]'::jsonb,
    TRUE,
    4.8,
    TRUE
  ),
  (
    'juice_003',
    'Beetroot Stamina Vitality',
    'Natural nitric oxide & endurance amplifier',
    'Energy Boosters',
    'Earthy nutrient-dense ruby beetroot combined with sweet pomegranate seeds, Fuji apples, and mint sprigs. Favored by university athletes and runners.',
    '["Ruby Beetroot", "Pomegranate Arils", "Fuji Apple", "Fresh Garden Mint"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    140.00,
    'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80',
    '{"calories": 135, "carbs": "31g", "protein": "3g", "vitaminC": "65%", "sugar": "22g"}'::jsonb,
    '["Enhances oxygen circulation", "Lowers blood pressure", "Sustained workout energy"]'::jsonb,
    TRUE,
    4.7,
    TRUE
  ),
  (
    'juice_004',
    'Tropical Sunrise Bliss',
    'Pure exotic mango, pineapple & passion fruit',
    'Pure Fruit',
    'Sweet Alphonso mango pulp cold-blended with golden pineapple chunks, tender coconut water, and a splash of passion fruit juice.',
    '["Alphonso Mango", "Golden Pineapple", "Tender Coconut Water", "Passion Fruit"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    150.00,
    'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80',
    '{"calories": 160, "carbs": "38g", "protein": "1.5g", "vitaminC": "110%", "sugar": "28g"}'::jsonb,
    '["Natural electrolyte hydration", "Digestive enzyme bromelain", "Mood elevation"]'::jsonb,
    TRUE,
    4.9,
    TRUE
  ),
  (
    'juice_005',
    'Wild Berry Antioxidant Surge',
    'Rich polyphenol & skin youth blend',
    'Energy Boosters',
    'A deep purple super-blend of organic blueberries, wild blackberries, acai berry puree, red grapes, and a gentle infusion of cold-brewed hibiscus tea.',
    '["Wild Blueberries", "Blackberries", "Acai Berry Puree", "Red Crimson Grapes", "Hibiscus Tea"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    160.00,
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80',
    '{"calories": 125, "carbs": "29g", "protein": "2g", "vitaminC": "85%", "sugar": "19g"}'::jsonb,
    '["Highest ORAC antioxidant rating", "Enhances brain focus", "Collagen protection"]'::jsonb,
    TRUE,
    4.8,
    FALSE
  ),
  (
    'juice_006',
    'Celery & Lemon Hydrator',
    'Pure hydration & morning alkalizer',
    'Detox Greens',
    'Crisp Californian organic celery cold-pressed with Sicilian lemon juice and a pinch of Himalayan pink salt. The quintessential morning detox ritual.',
    '["Californian Celery", "Sicilian Lemon Juice", "Himalayan Pink Rock Salt"]'::jsonb,
    '[{"volume": "250ml", "priceMultiplier": 0.8}, {"volume": "500ml", "priceMultiplier": 1.0}, {"volume": "1000ml", "priceMultiplier": 1.8}]'::jsonb,
    110.00,
    'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=800&q=80',
    '{"calories": 45, "carbs": "9g", "protein": "1.2g", "vitaminC": "40%", "sugar": "4g"}'::jsonb,
    '["Deep cellular hydration", "Flushes excess sodium", "Calms inflammation"]'::jsonb,
    TRUE,
    4.6,
    FALSE
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Sample Active Subscription for Student
INSERT INTO subscriptions (id, user_id, plan_name, items, frequency, delivery_slot, start_date, next_delivery_date, monthly_total, discount_applied, status)
VALUES
  (
    'sub_sample_001',
    'usr_student_002',
    'Daily Energy & Detox Plan',
    '[{"juiceId": "juice_001", "juiceName": "Green Detox Booster", "bottleSize": "500ml", "quantity": 1, "unitPrice": 130}, {"juiceId": "juice_002", "juiceName": "Citrus Immunity Glow", "bottleSize": "500ml", "quantity": 1, "unitPrice": 120}]'::jsonb,
    'Daily',
    '6:00 AM - 8:00 AM',
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '1 day',
    6750.00,
    10,
    'active'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Sample Delivery Orders for Student
INSERT INTO orders (id, user_id, subscription_id, items, delivery_date, delivery_slot, status, total_amount, is_paid)
VALUES
  (
    'ord_001',
    'usr_student_002',
    'sub_sample_001',
    '[{"juiceName": "Green Detox Booster", "bottleSize": "500ml", "quantity": 1, "price": 130}, {"juiceName": "Citrus Immunity Glow", "bottleSize": "500ml", "quantity": 1, "price": 120}]'::jsonb,
    CURRENT_DATE,
    '6:00 AM - 8:00 AM',
    'Delivered',
    250.00,
    TRUE
  ),
  (
    'ord_002',
    'usr_student_002',
    'sub_sample_001',
    '[{"juiceName": "Green Detox Booster", "bottleSize": "500ml", "quantity": 1, "price": 130}, {"juiceName": "Citrus Immunity Glow", "bottleSize": "500ml", "quantity": 1, "price": 120}]'::jsonb,
    CURRENT_DATE + INTERVAL '1 day',
    '6:00 AM - 8:00 AM',
    'Scheduled',
    250.00,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Sample Wallet Transactions
INSERT INTO transactions (id, user_id, type, amount, description, status, balance_after)
VALUES
  (
    'txn_001',
    'usr_student_002',
    'credit',
    1000.00,
    'Welcome Academic Bonus Credit',
    'Completed',
    1000.00
  ),
  (
    'txn_002',
    'usr_student_002',
    'debit',
    250.00,
    'Daily Delivery Batch #ord_001',
    'Completed',
    750.00
  ),
  (
    'txn_003',
    'usr_student_002',
    'credit',
    100.00,
    'Cashback Reward for Weekly Streak',
    'Completed',
    850.00
  )
ON CONFLICT (id) DO NOTHING;
