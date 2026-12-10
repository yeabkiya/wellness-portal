'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, clearToken, type User } from '@/lib/api';

// The top bar used on every logged-in page: title, who you are, and the action buttons.
// `user` is passed in by the page (it already fetched it), so the header makes no extra API call.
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
    <div className="mb-6 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {user && (
          <p className="text-sm opacity-70">
            {user.name} <span className="capitalize">({user.role})</span>
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        {/* Only patients can book (the API enforces this too; hiding the button is just good UX) */}
        {user?.role === 'patient' && (
          <Link href="/appointments/new" className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
            Book appointment
          </Link>
        )}
        <button onClick={handleLogout} className="rounded border px-3 py-1 text-sm">
          Log out
        </button>
      </div>
    </div>
  );
}