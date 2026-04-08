import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listMessages } from '../services/message.service.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const threadId = typeof req.query.threadId === 'string' ? req.query.threadId : undefined;
  const messages = await listMessages(threadId);
  return res.json({ items: messages });
});

export default router;
