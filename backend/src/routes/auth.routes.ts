import { Router } from 'express';
import { z } from 'zod';
import { login, getMe } from '../services/auth.service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const result = await login(parsed.data.email, parsed.data.password);
  if (!result) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  return res.json(result);
});

router.get('/me', requireAuth, async (req, res) => {
  const me = await getMe(req.auth!.userId);
  if (!me) return res.status(404).json({ error: 'User not found' });
  return res.json({ user: me });
});

export default router;
