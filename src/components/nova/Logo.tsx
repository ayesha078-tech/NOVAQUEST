import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nq-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.85 0.13 215)" />
          <stop offset="1" stopColor="oklch(0.68 0.25 305)" />
        </linearGradient>
      </defs>
      <path d="M16 1 L19 13 L31 16 L19 19 L16 31 L13 19 L1 16 L13 13 Z" fill="url(#nq-g)" />
      <circle cx="16" cy="16" r="3" fill="oklch(0.98 0.02 280)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="NOVAQUEST home">
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-wide">NOVAQUEST</span>
    </Link>
  );
}
