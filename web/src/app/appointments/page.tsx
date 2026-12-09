'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ApiError, apiFetch, clearToken, getToken, type Appointment, type User } from '@/lib/api';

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
    try {
      await apiFetch(`/appointments/${id}/cancel`, { method: 'PATCH' });
      await load(); // refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel.');
    }
  }

  async function handleLogout() {
    try {
      await apiFetch('/logout', { method: 'POST' }); // invalidates the token on the server
    } finally {
      clearToken();
      router.replace('/login');
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Appointments</h1>
          {user && (
            <p className="text-sm opacity-70">
              {user.name} ({user.role})
            </p>
          )}
        </div>
        <div className="flex gap-2">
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

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && appointments.length === 0 && <p>No appointments yet.</p>}

      <ul className="space-y-3">
        {appointments.map((a) => (
          <li key={a.id} className="flex items-start justify-between rounded border p-4">
            <div>
              <p className="font-medium">{new Date(a.scheduled_at).toLocaleString()}</p>
              <p className="text-sm">
                {a.patient?.name} with Dr. {a.physician?.name}
              </p>
              <p className="text-sm opacity-70">
                {a.reason ?? 'No reason given'} ({a.status})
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