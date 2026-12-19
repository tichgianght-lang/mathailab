import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b4ef5" />
          <stop offset="1" stopColor="#2bb3a3" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#lg)" />
      {/* bình thí nghiệm + chữ M */}
      <path d="M19 11h10M21 11v9l-8 13a3 3 0 0 0 2.6 4.5h16.8A3 3 0 0 0 35 33l-8-13v-9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 32l3.5-6 3 4 3-4 3.5 6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <header className="top">
      <Link to="/" className="brand">
        <Logo />
        <span>
          MING MATH &amp; AI LAB
          <small>THINK · EXPLORE · CREATE · MASTER</small>
        </span>
      </Link>
      <span className="sp" />
      {right}
    </header>
  );
}

export function Avatar({ name, color, size = 64 }: { name: string; color: string; size?: number }) {
  const initial = name.split(' ').pop()?.[0] ?? '?';
  return (
    <div className="avatar" style={{ background: color, width: size, height: size, fontSize: size * 0.38 }}>
      {initial}
    </div>
  );
}

export const ModuleIcon = ({ kind }: { kind: 'math' | 'ai' | 'challenge' | 'parent' | 'ums' }) => {
  const c = { math: ['#eeecff', '#5b4ef5'], ai: ['#e3f6f3', '#178a7d'], challenge: ['#fff1e5', '#c46a1c'], parent: ['#e8f0ff', '#2f5fd0'], ums: ['#fdeaf3', '#c2367a'] }[kind];
  const p = {
    math: 'M18 5H6l6 7-6 7h12',
    ai: 'M9 4h6v4H9zM6 8h12v10H6zM9 12h.01M15 12h.01M10 15h4M12 18v3',
    challenge: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM4 5h3v2a3 3 0 0 1-3-2zM20 5h-3v2a3 3 0 0 0 3-2',
    parent: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    ums: 'M4 6l8-3 8 3-8 3zM6 8v6c0 2 3 4 6 4s6-2 6-4V8',
  }[kind];
  return (
    <div className="ico" style={{ background: c[0] }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c[1]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={p} />
      </svg>
    </div>
  );
};
