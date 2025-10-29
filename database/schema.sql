-- Content Ideas Table
-- Stores generated content ideas based on persona and industry

CREATE TABLE IF NOT EXISTS content_ideas (
    id SERIAL PRIMARY KEY,
    persona VARCHAR(255) NOT NULL,
    industry VARCHAR(255) NOT NULL,
    ai_provider VARCHAR(50) NOT NULL,
    ai_model VARCHAR(100) NOT NULL,
    ideas JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_content_ideas_persona ON content_ideas(persona);
CREATE INDEX IF NOT EXISTS idx_content_ideas_industry ON content_ideas(industry);
CREATE INDEX IF NOT EXISTS idx_content_ideas_created_at ON content_ideas(created_at DESC);

-- Individual idea items (normalized structure)
CREATE TABLE IF NOT EXISTS idea_items (
    id SERIAL PRIMARY KEY,
    content_ideas_id INTEGER REFERENCES content_ideas(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    content_type VARCHAR(100),
    target_platform VARCHAR(100),
    hashtags TEXT[],
    priority INTEGER DEFAULT 5,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_idea_items_content_ideas_id ON idea_items(content_ideas_id);
CREATE INDEX IF NOT EXISTS idx_idea_items_status ON idea_items(status);

-- Comments
COMMENT ON TABLE content_ideas IS 'Stores batch of generated content ideas';
COMMENT ON TABLE idea_items IS 'Individual content idea items';
COMMENT ON COLUMN content_ideas.ideas IS 'JSON array of generated ideas';
COMMENT ON COLUMN idea_items.priority IS '1-10, where 10 is highest priority';
COMMENT ON COLUMN idea_items.status IS 'pending, approved, rejected, published';
