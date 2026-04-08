import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listThreads } from '../services/thread.service.js';

const router = Router();

router.get('/', requireAuth, async (_req, res) => {
  const threads = await listThreads();
  return res.json({ items: threads });
});

export default router;
