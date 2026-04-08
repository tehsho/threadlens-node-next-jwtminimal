const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';

export type SearchItem = {
  type: 'message' | 'thread';
  id: string;
  threadId: string;
  title: string | null;
  content: string;
  rank: number;
  createdAt: string;
  semanticScore: number | null;
  textScore: number | null;
};

export type SearchType = 'hybrid' | 'messages' | 'threads';

export async function searchRequestByType(
  type: SearchType,
  q: string,
  vector?: string,
  limit = 10,
  page = 1
) {
  const params = new URLSearchParams({
    q,
    limit: String(limit),
    page: String(page)
  });

  if (vector) {
    params.set('vector', vector);
  }

  const res = await fetch(`${API_URL}/search/${type}?${params.toString()}`, {
    headers: {
      ...getAuthHeader()
    },
    cache: 'no-store'
  });

  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export async function loginRequest(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}

function getAuthHeader(): Record<string, string> {
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('threadlens_token')
      : null;

  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function meRequest() {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { ...getAuthHeader() },
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('Unauthorized');
  return res.json();
}

export async function searchRequest(q: string, queryEmbedding?: string) {
  const url = new URL(`${API_URL}/search`);
  url.searchParams.set('q', q);
  if (queryEmbedding) url.searchParams.set('queryEmbedding', queryEmbedding);

  const res = await fetch(url.toString(), {
    headers: { ...getAuthHeader() },
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('Search failed');
  return res.json() as Promise<{ items: SearchItem[] }>;
}
