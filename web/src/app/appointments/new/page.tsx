'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ApiError, apiFetch, getToken } from '@/lib/api';

type Physician = { id: number; name: string };

export default function NewAppointmentPage() {
  const router = useRouter();
  const [physicians, setPhysicians] = useState<Physician[]>([]);
  const [physicianId, setPhysicianId] = useState('');
  const [when, setWhen] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load the doctors for the dropdown (and send logged-out visitors to login)
  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    apiFetch<Physician[]>('/physicians')
      .then(setPhysicians)
      .catch((err) => setError(err.message));
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          physician_id: Number(physicianId),
          // The date picker gives local time. toISOString() converts it to UTC,
          // so the server stores the correct moment no matter the time zone.
          scheduled_at: new Date(when).toISOString(),
          reason: reason || null,
        }),
      });
      router.push('/appointments');
    } catch (err) {
      // 422 errors (past date, taken slot, invalid doctor) come back with a readable message
      setError(err instanceof ApiError ? err.message : 'Could not book the appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-semibold">Book an appointment</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm">Physician</span>
          <select
            required
            value={physicianId}
            onChange={(e) => setPhysicianId(e.target.value)}
            className="mt-1 w-full rounded border bg-white p-2 text-black"
          >
            <option value="">Choose a physician</option>
            {physicians.map((p) => (
              <option key={p.id} value={p.id}>
                Dr. {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm">Date and time</span>
          <input
            type="datetime-local"
            required
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            className="mt-1 w-full rounded border bg-white p-2 text-black"
          />
        </label>

        <label className="block">
          <span className="text-sm">Reason (optional)</span>
          <input
            type="text"
            maxLength={255}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 w-full rounded border bg-white p-2 text-black"
          />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {submitting ? 'Booking...' : 'Book'}
          </button>
          <Link href="/appointments" className="rounded border px-4 py-2">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}