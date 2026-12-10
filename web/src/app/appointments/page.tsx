'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { ApiError, apiFetch, clearToken, getToken, type Appointment, type User } from '@/lib/api';

// Small colored label for an appointment's status.
function StatusBadge({ status }: { status: Appointment['status'] }) {
  const styles =
    status === 'scheduled'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
      : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200';
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles}`}>{status}</span>
  );
}

export default function AppointmentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetches who is logged in and their appointments together
  const load = useCallback(async () => {
    try {
      const [me, list] = await Promise.all([
        apiFetch<User>('/me'),
        apiFetch<Appointment[]>('/appointments'),
      ]);
      setUser(me);
      setAppointments(list);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearToken(); // token expired or invalid
        router.replace('/login');
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    load();
  }, [router, load]);

  async function handleCancel(id: number) {
    if (!window.confirm('Cancel this appointment?')) return;
    setError(''); // clear any old error before trying again
    try {
      await apiFetch(`/appointments/${id}/cancel`, { method: 'PATCH' });
      await load(); // refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel.');
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Header title="Appointments" user={user} />

      {error && <p className="mb-3 text-red-500">{error}</p>}

      {/* Loading skeleton: gray pulsing boxes that hold the place of the cards */}
      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-line bg-surface/60" />
          ))}
        </div>
      )}

      {/* Empty state: friendlier than a plain "No appointments yet." */}
      {!loading && !error && appointments.length === 0 && (
        <div className="rounded-xl border border-dashed border-line bg-surface/60 p-10 text-center">
          <p className="font-medium">No appointments yet</p>
          <p className="mt-1 text-sm text-muted">
            {user?.role === 'patient'
              ? 'Book your first visit with a physician.'
              : 'Appointments will show up here once patients book them.'}
          </p>
          {user?.role === 'patient' && (
            <Link
              href="/appointments/new"
              className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-hover"
            >
              Book appointment
            </Link>
          )}
        </div>
      )}

      <ul className="space-y-3">
        {appointments.map((a) => (
          <li
            key={a.id}
            // Surface color, soft shadow, and a lift on hover. Canceled ones are dimmed.
            className={`flex items-start justify-between gap-4 rounded-xl border border-line bg-surface p-5 shadow-sm transition hover:shadow-md ${
              a.status === 'cancelled' ? 'opacity-60' : ''
            }`}
          >
            <div>
              <p className="font-semibold">{new Date(a.scheduled_at).toLocaleString()}</p>
              <p className="text-sm">
                {a.patient?.name} with {a.physician?.name}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm">
                <StatusBadge status={a.status} />
                <span className="text-muted">{a.reason ?? 'No reason given'}</span>
              </p>
            </div>
            {a.status === 'scheduled' && (
              <button
                onClick={() => handleCancel(a.id)}
                className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm transition hover:border-red-400 hover:text-red-500"
              >
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}