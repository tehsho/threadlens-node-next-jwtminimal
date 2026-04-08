import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  searchHybridHandler,
  searchMessagesHandler,
  searchThreadsHandler
} from '../controllers/search.controller.js';

const router = Router();

router.get('/hybrid', requireAuth, searchHybridHandler);
router.get('/messages', requireAuth, searchMessagesHandler);
router.get('/threads', requireAuth, searchThreadsHandler);

export default router;