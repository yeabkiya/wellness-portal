'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { ApiError, apiFetch, clearToken, getToken, type Appointment, type User } from '@/lib/api';

// Small colored label for an appointment's status.
function StatusBadge({ status }: { status: Appointment['status'] }) {
  const styles =
    status === 'scheduled'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
      : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles}`}>{status}</span>;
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
    <main className="mx-auto max-w-2xl p-6">
      <Header title="Appointments" user={user} />

      {loading && <p>Loading...</p>}
      {error && <p className="mb-3 text-red-500">{error}</p>}
      {!loading && !error && appointments.length === 0 && <p>No appointments yet.</p>}

      <ul className="space-y-3">
        {appointments.map((a) => (
          <li
            key={a.id}
            // Canceled appointments are dimmed so the active ones stand out
            className={`flex items-start justify-between rounded border p-4 ${
              a.status === 'cancelled' ? 'opacity-60' : ''
            }`}
          >
            <div>
              <p className="font-medium">{new Date(a.scheduled_at).toLocaleString()}</p>
              <p className="text-sm">
                {a.patient?.name} with {a.physician?.name}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm">
                <StatusBadge status={a.status} />
                <span className="opacity-70">{a.reason ?? 'No reason given'}</span>
              </p>
            </div>
            {a.status === 'scheduled' && (
              <button onClick={() => handleCancel(a.id)} className="rounded border px-3 py-1 text-sm">
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}