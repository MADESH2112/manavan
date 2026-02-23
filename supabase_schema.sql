-- ================================================
-- ResumeAI - Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    phone TEXT,
    location TEXT,
    bio TEXT,
    role TEXT,
    company TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. RESUME ANALYSES TABLE
CREATE TABLE IF NOT EXISTS analyses (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    score INTEGER DEFAULT 0,
    breakdown JSONB DEFAULT '{}',
    keywords JSONB DEFAULT '[]',
    improvements JSONB DEFAULT '[]',
    analyzed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. USER SETTINGS TABLE
CREATE TABLE IF NOT EXISTS user_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    notifications JSONB DEFAULT '{"email": true, "analysis": true, "weekly": false, "tips": true, "marketing": false}',
    appearance JSONB DEFAULT '{"theme": "light", "fontSize": "medium", "animations": true}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS) 
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- 5. Create policies (allow all operations for now via service role)
CREATE POLICY "Allow all for users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for analyses" ON analyses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for user_settings" ON user_settings FOR ALL USING (true) WITH CHECK (true);

-- 6. Insert a test user
INSERT INTO users (email, password, name) 
VALUES ('test@example.com', 'password123', 'Test User')
ON CONFLICT (email) DO NOTHING;
