import { pool } from '../db/pool.js';
import { signToken } from '../utils/jwt.js';

export async function login(email: string, password: string) {
  const result = await pool.query(
    `SELECT id, email, full_name, is_active
     FROM users
     WHERE lower(email) = lower($1)
       AND password_hash = crypt($2, password_hash)
     LIMIT 1`,
    [email, password]
  );

  const user = result.rows[0];
  if (!user || !user.is_active) {
    return null;
  }

  const token = signToken({ sub: user.id, email: user.email, role: 'user' });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      roleName: 'user'
    }
  };
}

export async function getMe(userId: string) {
  const result = await pool.query(
    `SELECT id, email, full_name
     FROM users
     WHERE id = $1 AND is_active = true`,
    [userId]
  );

  const user = result.rows[0];
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    roleName: 'user'
  };
}
