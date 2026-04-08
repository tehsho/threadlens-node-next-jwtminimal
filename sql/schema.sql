-- Original ThreadLens search schema + minimal JWT login support

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Clean up for reruns
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS thread_documents CASCADE;

-- =========================
-- 1. Messages table
-- =========================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL,
    parent_id UUID NULL,
    author_name TEXT NOT NULL,
    source_platform TEXT NOT NULL DEFAULT 'internal',
    language_code TEXT NOT NULL DEFAULT 'en',
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tags TEXT[] NOT NULL DEFAULT '{}',
    reaction_count INT NOT NULL DEFAULT 0,
    is_solution_candidate BOOLEAN NOT NULL DEFAULT FALSE,

    -- Full-text search vector
    search_vector tsvector,

    -- Vector embedding
    embedding vector(4)
);

CREATE INDEX idx_messages_thread_id ON messages(thread_id);
CREATE INDEX idx_messages_parent_id ON messages(parent_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_tags_gin ON messages USING GIN(tags);
CREATE INDEX idx_messages_search_vector ON messages USING GIN(search_vector);
CREATE INDEX idx_messages_embedding ON messages
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- =========================
-- 2. Thread documents table
-- =========================
CREATE TABLE thread_documents (
    thread_id UUID PRIMARY KEY,
    root_message_id UUID NOT NULL,
    title_or_root_content TEXT NOT NULL,
    aggregated_content TEXT NOT NULL,
    summary TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    message_count INT NOT NULL DEFAULT 1,
    participant_count INT NOT NULL DEFAULT 1,
    tags TEXT[] NOT NULL DEFAULT '{}',

    -- Full-text search vector
    search_vector tsvector,

    -- Vector embedding
    embedding vector(4)
);

CREATE INDEX idx_thread_documents_created_at ON thread_documents(created_at DESC);
CREATE INDEX idx_thread_documents_tags_gin ON thread_documents USING GIN(tags);
CREATE INDEX idx_thread_documents_search_vector ON thread_documents USING GIN(search_vector);
CREATE INDEX idx_thread_documents_embedding ON thread_documents
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- =========================
-- 3. Users table for JWT login only
-- =========================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- =========================
-- 4. Trigger to maintain search_vector
-- =========================
CREATE OR REPLACE FUNCTION messages_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', coalesce(NEW.content, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(array_to_string(NEW.tags, ' '), '')), 'B') ||
        setweight(to_tsvector('english', coalesce(NEW.author_name, '')), 'C');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_messages_search_vector
BEFORE INSERT OR UPDATE OF content, tags, author_name
ON messages
FOR EACH ROW
EXECUTE FUNCTION messages_search_vector_update();

CREATE OR REPLACE FUNCTION thread_documents_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', coalesce(NEW.title_or_root_content, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.summary, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.aggregated_content, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(array_to_string(NEW.tags, ' '), '')), 'C');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_thread_documents_search_vector
BEFORE INSERT OR UPDATE OF title_or_root_content, summary, aggregated_content, tags
ON thread_documents
FOR EACH ROW
EXECUTE FUNCTION thread_documents_search_vector_update();
