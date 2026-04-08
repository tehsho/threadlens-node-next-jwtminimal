'use client';

import { useEffect, useState } from 'react';
import { meRequest, searchRequestByType, SearchItem } from '@/lib/api';
import { useRouter } from 'next/navigation';

type SearchType = 'hybrid' | 'messages' | 'threads';

function useDebouncedValue<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function SearchPageDebounce() {
  const router = useRouter();

  const [userName, setUserName] = useState('');
  const [query, setQuery] = useState('login solution');
  const [embedding, setEmbedding] = useState('0.11,0.20,0.30,0.39');
  const [searchType, setSearchType] = useState<SearchType>('hybrid');

  const [results, setResults] = useState<SearchItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedQuery = useDebouncedValue(query, 500);

  useEffect(() => {
    async function boot() {
      const token = window.localStorage.getItem('threadlens_token');
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        const me = await meRequest();
        setUserName(me.user.full_name || me.user.fullName || me.user.email);
        setReady(true);
      } catch {
        window.localStorage.removeItem('threadlens_token');
        window.localStorage.removeItem('threadlens_user');
        router.replace('/login');
      }
    }

    void boot();
  }, [router]);

  async function runSearch(targetPage = page, searchQuery = query) {
    setLoading(true);
    setError(null);

    try {
      const data = await searchRequestByType(
        searchType,
        searchQuery,
        embedding || undefined,
        pageSize,
        targetPage
      );

      const items = data.results || [];
      setResults(items);
      setPage(targetPage);
      setHasSearched(true);
      setHasMore(data.hasMore ?? items.length === pageSize);
    } catch {
      setError('Search failed. Check the API, token, and query embedding format.');
      setResults([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    await runSearch(1, query);
  }

  async function goToPrevPage() {
    if (page <= 1 || loading) return;
    await runSearch(page - 1, debouncedQuery);
  }

  async function goToNextPage() {
    if (!hasMore || loading) return;
    await runSearch(page + 1, debouncedQuery);
  }

  function logout() {
    window.localStorage.removeItem('threadlens_token');
    window.localStorage.removeItem('threadlens_user');
    router.replace('/login');
  }

  useEffect(() => {
    if (!ready) return;
    if (!debouncedQuery.trim()) {
      setResults([]);
      setHasMore(false);
      setHasSearched(false);
      return;
    }

    void runSearch(1, debouncedQuery);
  }, [debouncedQuery, searchType, pageSize, ready]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 text-sm text-gray-500">
        Checking session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">ThreadLens Search</h1>
            <p className="mt-1 text-sm text-gray-500">
              JWT-protected search over messages and thread documents.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-700">{userName}</span>
            <button
              onClick={logout}
              className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">Search</h2>

          <form onSubmit={onSearch} className="mt-4 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Search type
              </label>
              <select
                value={searchType}
                onChange={(e) => {
                  setSearchType(e.target.value as SearchType);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
              >
                <option value="hybrid">Hybrid</option>
                <option value="messages">Messages</option>
                <option value="threads">Threads</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Query text
              </label>
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
                placeholder="login solution"
              />
              <p className="mt-2 text-xs text-gray-500">
                Search runs automatically after you stop typing for 500ms.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Query embedding (optional)
              </label>
              <textarea
                value={embedding}
                onChange={(e) => {
                  setEmbedding(e.target.value);
                  setPage(1);
                }}
                className="min-h-24 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
                placeholder="[0.11,0.20,0.30,0.39]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Page size
              </label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <button
              disabled={loading}
              className="rounded-xl bg-cyan-500 px-4 py-2 font-medium text-white transition hover:bg-cyan-600 disabled:opacity-60"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}
        </section>

        {hasSearched ? (
          <section className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm text-gray-500">
              Page <span className="font-medium text-gray-900">{page}</span>
              {' · '}
              Showing up to <span className="font-medium text-gray-900">{pageSize}</span> results
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goToPrevPage}
                disabled={page === 1 || loading}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={goToNextPage}
                disabled={!hasMore || loading}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </section>
        ) : null}

        <section className="space-y-3">
          {hasSearched && results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 text-sm text-gray-500">
              No results found for this page.
            </div>
          ) : null}

          {!hasSearched ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 text-sm text-gray-500">
              No results yet. Start typing in Query text to search automatically.
            </div>
          ) : null}

          {results.map((item) => (
            <article
              key={`${item.type}-${item.id}`}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2 py-1 text-xs uppercase tracking-wide text-cyan-700">
                    {item.type}
                  </span>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">
                    {item.title ?? 'Untitled thread'}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Thread ID: {item.threadId}
                  </p>
                </div>

                <div className="text-right text-xs text-gray-500">
                  <div>Rank: {item.rank?.toFixed?.(3) ?? item.rank}</div>
                  <div>Text: {item.textScore?.toFixed?.(3) ?? '-'}</div>
                  <div>Semantic: {item.semanticScore?.toFixed?.(3) ?? '-'}</div>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">
                {item.content}
              </p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}