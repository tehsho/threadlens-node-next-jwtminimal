import { Request, Response } from 'express';
import {
  searchHybrid,
  searchMessages,
  searchThreads
} from '../services/search.service.js';

import {parseLimit, parsePage, normalizeVector}  from '../utils/search.utils.js';

export async function searchHybridHandler(req: Request, res: Response) {
  const q = String(req.query.q ?? '').trim();
  const vector = normalizeVector(
    req.query.vector ? String(req.query.vector) : undefined
  );
  const limit = parseLimit(req.query.limit, 10);
  const page = parsePage(req.query.page, 1);
  const offset = (page - 1) * limit;

  const results = await searchHybrid({ q, vector, limit, offset });

  res.json({
    results,
    page,
    limit,
    hasMore: results.length === limit
  });
}

export async function searchMessagesHandler(req: Request, res: Response) {
  const q = String(req.query.q ?? '').trim();
  const vector = normalizeVector(
    req.query.vector ? String(req.query.vector) : undefined
  );
  const limit = parseLimit(req.query.limit, 10);
  const page = parsePage(req.query.page, 1);
  const offset = (page - 1) * limit;

  const results = await searchMessages({ q, vector, limit, offset });

  res.json({
    results,
    page,
    limit,
    hasMore: results.length === limit
  });
}

export async function searchThreadsHandler(req: Request, res: Response) {
  const q = String(req.query.q ?? '').trim();
  const vector = normalizeVector(
    req.query.vector ? String(req.query.vector) : undefined
  );
  const limit = parseLimit(req.query.limit, 10);
  const page = parsePage(req.query.page, 1);
  const offset = (page - 1) * limit;

  const results = await searchThreads({ q, vector, limit, offset });

  res.json({
    results,
    page,
    limit,
    hasMore: results.length === limit
  });
}