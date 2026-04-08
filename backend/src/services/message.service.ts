import { pool } from '../db/pool.js';

export async function listMessages(threadId?: string) {
  const result = await pool.query(
    `SELECT id, thread_id, parent_id, author_name, source_platform, language_code,
            content, created_at, tags, reaction_count, is_solution_candidate
     FROM messages
     WHERE ($1::uuid IS NULL OR thread_id = $1::uuid)
     ORDER BY created_at ASC`,
    [threadId ?? null]
  );
  return result.rows;
}
