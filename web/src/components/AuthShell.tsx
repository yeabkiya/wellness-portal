import type { ReactNode } from 'react';

// Shared layout for the login and register pages:
// a colorful brand panel on the left (hidden on phones) and the form on the right.
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode; // the form
  footer: ReactNode;   // the "Don't have an account?" link
}) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Brand panel: gradient background with the logo and a short pitch */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-600 to-blue-700 p-12 text-white md:flex">
        {/* Two soft translucent circles for a bit of depth */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">
          <Logo className="bg-white/20" />
          <span className="text-lg font-semibold">Wellness Portal</span>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-semibold leading-tight">Your health,<br />on your schedule.</h2>
          <ul className="mt-6 space-y-3 text-white/90">
            <li>Book visits with your physician</li>
            <li>See upcoming and past appointments</li>
            <li>Your appointments are visible only to you and your care team</li>
          </ul>
        </div>

        <p className="relative text-sm text-white/70">Portfolio demo project. Uses fake data only.</p>
      </aside>

      {/* Form side */}
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* On phones the brand panel is hidden, so show the logo here instead */}
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <Logo className="bg-accent" />
            <span className="text-lg font-semibold">Wellness Portal</span>
          </div>

          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>

          {children}

          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}

// The heartbeat-line logo (same one as the Header)
function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${className}`}>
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
  );
}