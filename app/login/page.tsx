'use client';
// This file is the address "/login".
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { Logo } from '@/components/Icons';
import { postJson } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'in' | 'up'>('in'); // sign in, or create account
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); // do not reload the page
    setError('');
    setBusy(true);
    try {
      await postJson(mode === 'in' ? '/auth/login' : '/auth/register', { email, password });
      router.push('/chat');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Something went wrong');
      setBusy(false);
    }
  }

  const tab = (active: boolean) =>
    `-mb-px border-b-2 pb-3 font-medium ${active ? 'border-ink text-ink' : 'border-transparent text-muted'}`;
  const input =
    'h-[42px] rounded-[10px] border border-[#d8d6ce] bg-white px-3 outline-none focus:border-accent';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-12">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2.5">
          <Logo size={26} />
          <span className="text-lg font-semibold tracking-tight">ViralLens</span>
        </div>
        <h1 className="mt-2 text-[32px] leading-tight font-medium tracking-tight">
          Ask your documents.
        </h1>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">
          Upload contracts, policies and manuals. Every answer shows exactly where it came from.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="w-full max-w-[400px] rounded-2xl border border-line bg-white p-7"
      >
        <div className="mb-6 flex gap-6 border-b border-line">
          <button type="button" onClick={() => setMode('in')} className={tab(mode === 'in')}>
            Sign in
          </button>
          <button type="button" onClick={() => setMode('up')} className={tab(mode === 'up')}>
            Create account
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-[13px] font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-[13px] font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={mode === 'up' ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={input}
            />
            {mode === 'up' && <span className="text-xs text-muted">At least 8 characters.</span>}
          </div>

          {error && <p className="text-[13px] text-danger">{error}</p>}

          <button
            disabled={busy}
            className="mt-1 h-11 rounded-[10px] bg-accent font-medium text-white hover:bg-[#174a3c] disabled:opacity-60"
          >
            {mode === 'in' ? 'Sign in' : 'Create account'}
          </button>
        </div>
      </form>

      <p className="max-w-[400px] text-center text-[13px] leading-relaxed text-muted">
        Private by design. Only you can see your documents, and deleting one removes it for good.
      </p>
    </div>
  );
}
