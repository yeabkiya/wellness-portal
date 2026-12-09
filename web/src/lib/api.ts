// One place that knows how to talk to the Laravel API.

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type User = {
  id: number;
  name: string;
  email: string;
  role: 'patient' | 'physician' | 'admin';
};

export type Appointment = {
  id: number;
  scheduled_at: string;
  reason: string | null;
  status: 'scheduled' | 'cancelled';
  patient?: { id: number; name: string };
  physician?: { id: number; name: string };
};

// A custom error that carries the HTTP status, so pages can react to 401, 422, etc.
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// The login token lives in the browser's localStorage.
// (Simple for a portfolio project. Production apps often use httpOnly cookies instead.)
export const getToken = () =>
  typeof window === 'undefined' ? null : localStorage.getItem('token');
export const setToken = (token: string) => localStorage.setItem('token', token);
export const clearToken = () => localStorage.removeItem('token');

// Wrapper around fetch that adds the JSON headers and the login token automatically.
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, body?.message ?? 'Something went wrong.');
  }
  return body as T;
}