-- =============================================
-- Birthday Rolling Paper - Supabase Schema
-- =============================================

-- TABLE: rolling_papers
CREATE TABLE rolling_papers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug VARCHAR(10) UNIQUE NOT NULL,
  recipient_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9]{6,10}$'),
  CONSTRAINT recipient_name_not_empty CHECK (LENGTH(TRIM(recipient_name)) > 0)
);

CREATE INDEX idx_rolling_papers_slug ON rolling_papers (slug);

-- TABLE: messages
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  rolling_paper_id UUID NOT NULL REFERENCES rolling_papers(id) ON DELETE CASCADE,
  author_name VARCHAR(30) NOT NULL,
  content TEXT NOT NULL,
  color VARCHAR(7) DEFAULT '#FFF9C4' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT author_name_not_empty CHECK (LENGTH(TRIM(author_name)) > 0),
  CONSTRAINT content_not_empty CHECK (LENGTH(TRIM(content)) > 0),
  CONSTRAINT content_max_length CHECK (LENGTH(content) <= 500),
  CONSTRAINT valid_hex_color CHECK (color ~ '^#[0-9A-Fa-f]{6}$')
);

CREATE INDEX idx_messages_paper_id ON messages (rolling_paper_id, created_at ASC);

-- =============================================
-- Row Level Security
-- =============================================
ALTER TABLE rolling_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- rolling_papers: anyone can read and create
CREATE POLICY "Anyone can view rolling papers"
  ON rolling_papers FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create rolling papers"
  ON rolling_papers FOR INSERT
  WITH CHECK (true);

-- messages: anyone can read and create
CREATE POLICY "Anyone can view messages"
  ON messages FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create messages"
  ON messages FOR INSERT
  WITH CHECK (true);

-- =============================================
-- Storage: message-images bucket
-- =============================================
-- Run this in the Supabase Dashboard > Storage:
-- 1. Create a new bucket called "message-images"
-- 2. Set it to "Public" bucket
-- 3. Add policy: Allow anonymous uploads (INSERT)
-- 4. Add policy: Allow public reads (SELECT)
--
-- Or use SQL:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('message-images', 'message-images', true);
