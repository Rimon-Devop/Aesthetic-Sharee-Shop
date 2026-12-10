import Link from "next/link";

export function PageShell({ children, step }: { children: React.ReactNode; step?: string }) {
  return (
    <div className="page">
      <header className="page__head">
        <Link href="/" className="logo">
          <svg viewBox="0 0 24 14" className="logo__mark" aria-hidden="true">
            <path d="M2 12 L7 4 L12 12 L17 4 L22 12" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="12" cy="3" r="1.4" fill="currentColor" />
          </svg>
          <span className="logo__word">THARI</span>
          <span className="logo__sub">Kanchipuram Silks</span>
        </Link>
        {step && <span className="page__step">{step}</span>}
        <Link href="/" className="page__back">
          ← Back to the store
        </Link>
      </header>
      <main className="page__main">{children}</main>
    </div>
  );
}
