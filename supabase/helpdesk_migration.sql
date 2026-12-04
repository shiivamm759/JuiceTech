-- ==============================================================================
-- JUICETECH - HELPDESK TICKETS & CUSTOMER FEEDBACK MIGRATION
-- Run this in Supabase SQL Editor to add Helpdesk & Feedback tables
-- without resetting your existing profiles, juices, subscriptions, or orders.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS helpdesk_tickets (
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

CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  category TEXT DEFAULT 'Overall Experience',
  comment TEXT NOT NULL,
  admin_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE helpdesk_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow full access to helpdesk_tickets" ON helpdesk_tickets;
CREATE POLICY "Allow full access to helpdesk_tickets" ON helpdesk_tickets FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow full access to feedback" ON feedback;
CREATE POLICY "Allow full access to feedback" ON feedback FOR ALL USING (true);

GRANT ALL ON TABLE helpdesk_tickets TO anon, authenticated, service_role;
GRANT ALL ON TABLE feedback TO anon, authenticated, service_role;
