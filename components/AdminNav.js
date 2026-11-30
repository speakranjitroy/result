'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const LINKS = [
  { href: '/admin/results', label: 'Results Dashboard' },
  { href: '/admin/entry', label: 'Enter / Upload Results' },
  { href: '/admin/settings', label: 'Site Settings' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === '/admin/login') return null;

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  }

  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark">
      <div className="container-xl flex-wrap">
        <span className="navbar-brand">Admin</span>
        <ul className="navbar-nav me-auto flex-wrap">
          {LINKS.map((l) => (
            <li className="nav-item" key={l.href}>
              <Link className={`nav-link ${pathname.startsWith(l.href) ? 'active fw-semibold' : ''}`} href={l.href}>{l.label}</Link>
            </li>
          ))}
          <li className="nav-item">
            <a className="nav-link" href="/" target="_blank" rel="noreferrer">View Site ↗</a>
          </li>
        </ul>
        <button className="btn btn-outline-light btn-sm" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
