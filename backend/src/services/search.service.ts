import { pool } from '../db/pool.js';
import { SearchRow, SearchHit, SearchParams } from '../types/search.js';


function mapRows(rows: SearchRow[]): SearchHit[] {
  return rows.map((row: SearchRow) => ({
    type: row.type,
    id: row.id,
    threadId: row.thread_id,
    title: row.title,
    content: row.content,
    rank: Number(row.rank),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    semanticScore:
      row.semantic_score === null ? null : Number(row.semantic_score),
    textScore:
      row.text_score === null ? null : Number(row.text_score)
  }));
}

function hasVector(vector?: string): boolean {
  return Boolean(vector && vector.trim().length > 0);
}

export async function searchMessages({
  q,
  vector,
  limit,
  offset
}: SearchParams): Promise<SearchHit[]> {
  if (hasVector(vector)) {
    const sql = `
      SELECT
        'message'::text AS type,
        id::text AS id,
        thread_id::text AS thread_id,
        author_name AS title,
        content,
        (1 - (embedding <=> $1::vector)) AS rank,
        created_at,
        (1 - (embedding <=> $1::vector)) AS semantic_score,
        NULL::float AS text_score
      FROM messages
      ORDER BY embedding <=> $1::vector
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query<SearchRow>(sql, [vector, limit, offset]);
    return mapRows(result.rows);
  }

  const sql = `
    SELECT
      'message'::text AS type,
      id::text AS id,
      thread_id::text AS thread_id,
      author_name AS title,
      content,
      ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS rank,
      created_at,
      NULL::float AS semantic_score,
      ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS text_score
    FROM messages
    WHERE search_vector @@ plainto_tsquery('english', $1)
    ORDER BY rank DESC, created_at DESC
    LIMIT $2 OFFSET $3
  `;

  const result = await pool.query<SearchRow>(sql, [q, limit, offset]);
  return mapRows(result.rows);
}

export async function searchThreads({
  q,
  vector,
  limit,
  offset
}: SearchParams): Promise<SearchHit[]> {
  if (hasVector(vector)) {
    const sql = `
      SELECT
        'thread'::text AS type,
        thread_id::text AS id,
        thread_id::text AS thread_id,
        title_or_root_content AS title,
        COALESCE(summary, aggregated_content) AS content,
        (1 - (embedding <=> $1::vector)) AS rank,
        created_at,
        (1 - (embedding <=> $1::vector)) AS semantic_score,
        NULL::float AS text_score
      FROM thread_documents
      ORDER BY embedding <=> $1::vector
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query<SearchRow>(sql, [vector, limit, offset]);
    return mapRows(result.rows);
  }

  const sql = `
    SELECT
      'thread'::text AS type,
      thread_id::text AS id,
      thread_id::text AS thread_id,
      title_or_root_content AS title,
      COALESCE(summary, aggregated_content) AS content,
      ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS rank,
      created_at,
      NULL::float AS semantic_score,
      ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS text_score
    FROM thread_documents
    WHERE search_vector @@ plainto_tsquery('english', $1)
    ORDER BY rank DESC, created_at DESC
    LIMIT $2 OFFSET $3
  `;

  const result = await pool.query<SearchRow>(sql, [q, limit, offset]);
  return mapRows(result.rows);
}

export async function searchHybrid({
  q,
  vector,
  limit,
  offset
}: SearchParams): Promise<SearchHit[]> {
  if (!hasVector(vector)) {
    const [messages, threads] = await Promise.all([
      searchMessages({ q, limit, offset, vector: undefined }),
      searchThreads({ q, limit, offset, vector: undefined })
    ]);

    return [...messages, ...threads]
      .sort((a, b) => b.rank - a.rank)
      .slice(0, limit);
  }

  const sql = `
    WITH message_hits AS (
      SELECT
        'message'::text AS type,
        id::text AS id,
        thread_id::text AS thread_id,
        author_name AS title,
        content,
        created_at,
        ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS text_score,
        (1 - (embedding <=> $2::vector)) AS semantic_score
      FROM messages
    ),
    thread_hits AS (
      SELECT
        'thread'::text AS type,
        thread_id::text AS id,
        thread_id::text AS thread_id,
        title_or_root_content AS title,
        COALESCE(summary, aggregated_content) AS content,
        created_at,
        ts_rank_cd(search_vector, plainto_tsquery('english', $1)) AS text_score,
        (1 - (embedding <=> $2::vector)) AS semantic_score
      FROM thread_documents
    )
    SELECT
      type,
      id,
      thread_id,
      title,
      content,
      created_at,
      text_score,
      semantic_score,
      (
        0.6 * COALESCE(text_score, 0) +
        0.4 * COALESCE(semantic_score, 0)
      ) AS rank
    FROM (
      SELECT * FROM message_hits
      UNION ALL
      SELECT * FROM thread_hits
    ) hits
    WHERE COALESCE(text_score, 0) > 0
       OR COALESCE(semantic_score, 0) > 0
    ORDER BY rank DESC, created_at DESC
    LIMIT $3 OFFSET $4
  `;

  const result = await pool.query<SearchRow>(sql, [q, vector, limit, offset]);
  return mapRows(result.rows);
}