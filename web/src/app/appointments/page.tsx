'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError, apiFetch, clearToken, getToken, type Appointment } from '@/lib/api';

export default function AppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Runs once when the page loads: no token means "go log in", otherwise fetch the data
  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }

    apiFetch<Appointment[]>('/appointments')
      .then(setAppointments)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearToken(); // token expired or invalid
          router.replace('/login');
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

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
        <h1 className="text-2xl font-semibold">My appointments</h1>
        <button onClick={handleLogout} className="rounded border px-3 py-1 text-sm">
          Log out
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && appointments.length === 0 && <p>No appointments yet.</p>}

      <ul className="space-y-3">
        {appointments.map((a) => (
          <li key={a.id} className="rounded border p-4">
            <p className="font-medium">{new Date(a.scheduled_at).toLocaleString()}</p>
            <p className="text-sm">
              {a.patient?.name} with Dr. {a.physician?.name}
            </p>
            <p className="text-sm opacity-70">
              {a.reason ?? 'No reason given'} ({a.status})
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}