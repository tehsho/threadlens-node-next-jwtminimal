'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginRequest } from '@/lib/api';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('demo@threadlens.local');
  const [password, setPassword] = useState('Passw0rd!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await loginRequest(email, password);
      window.localStorage.setItem('threadlens_token', data.token);
      window.localStorage.setItem('threadlens_user', JSON.stringify(data.user));
      router.replace('/search');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-lg"
    >
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">ThreadLens Login</h1>
        <p className="mt-1 text-sm text-gray-500">
          JWT auth against the Node.js API.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Password</label>
        <input
          type="password"
          className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      <button
        disabled={loading}
        className="w-full rounded-xl bg-cyan-500 px-4 py-2 font-medium text-white transition hover:bg-cyan-600 disabled:opacity-60"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}