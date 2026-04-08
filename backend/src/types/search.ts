export type SearchHit = {
  type: 'message' | 'thread';
  id: string;
  threadId: string;
  title: string | null;
  content: string | null;
  rank: number;
  createdAt: string;
  semanticScore: number | null;
  textScore: number | null;
};

export type SearchParams = {
  q: string;
  vector?: string;
  limit: number;
  offset: number;
};

export type SearchRow = {
  type: 'message' | 'thread';
  id: string;
  thread_id: string;
  title: string | null;
  content: string | null;
  rank: number | string;
  created_at: string | Date;
  semantic_score: number | string | null;
  text_score: number | string | null;
};