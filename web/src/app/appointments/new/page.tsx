'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ApiError, apiFetch, getToken } from '@/lib/api';

type Physician = { id: number; name: string };

// Shared input style. bg-white + text-black keeps the text readable in dark mode too.
const inputClass =
  'mt-1 w-full rounded-lg border border-line bg-white p-2.5 text-black outline-none focus:border-accent focus:ring-2 focus:ring-accent/30';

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
    <main className="mx-auto max-w-md px-6 py-10">
      {/* Back link, so the page never feels like a dead end */}
      <Link href="/appointments" className="text-sm text-muted transition hover:text-accent">
        &larr; Back to appointments
      </Link>

      {/* The form lives in a card, like the appointment cards on the list page */}
      <div className="mt-4 rounded-xl border border-line bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Book an appointment</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Choose a physician and a time that works for you.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium">Physician</span>
            <select
              required
              value={physicianId}
              onChange={(e) => setPhysicianId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose a physician</option>
              {physicians.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Date and time</span>
            <input
              type="datetime-local"
              required
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium">
              Reason <span className="font-normal text-muted">(optional)</span>
            </span>
            <input
              type="text"
              maxLength={255}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputClass}
            />
          </label>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-accent-hover disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Book'}
            </button>
            <Link
              href="/appointments"
              className="rounded-lg border border-line px-5 py-2.5 font-medium transition hover:border-accent"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}