'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, clearToken, type User } from '@/lib/api';

// The top bar used on every logged-in page: logo, page title, who you are, and the action buttons.
export default function Header({ title, user }: { title: string; user: User | null }) {
  const router = useRouter();

  async function handleLogout() {
    try {
      await apiFetch('/logout', { method: 'POST' }); // invalidates the token on the server
    } finally {
      clearToken(); // always clear locally, even if the request failed
      router.replace('/login');
    }
  }

  return (
    <header className="mb-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {/* Logo: a teal rounded square with a heartbeat line (inline SVG, so no image file needed) */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-tight">{title}</h1>
          {user && (
            <p className="text-sm text-muted">
              {user.name} <span className="capitalize">({user.role})</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-2">
        {/* Only patients can book (the API enforces this too; hiding the button is just good UX) */}
        {user?.role === 'patient' && (
          <Link
            href="/appointments/new"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-accent-hover"
          >
            Book appointment
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium transition hover:border-accent"
        >
          Log out
        </button>
      </div>
    </header>
  );
}