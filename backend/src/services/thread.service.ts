import { pool } from '../db/pool.js';

export async function listThreads() {
  const result = await pool.query(
    `SELECT td.thread_id,
            td.root_message_id,
            td.title_or_root_content,
            td.summary,
            td.created_at,
            td.updated_at,
            td.message_count,
            td.participant_count,
            td.tags
     FROM thread_documents td
     ORDER BY td.updated_at DESC`
  );
  return result.rows;
}
