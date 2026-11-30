'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    });
    setBusy(false);
    if (r.ok) router.replace('/admin/results');
    else setErr((await r.json()).error || 'Login failed');
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 380, marginTop: 80 }}>
      <form className="card shadow-sm" onSubmit={submit}>
        <div className="card-header bg-dark text-white fw-semibold">Admin Login</div>
        <div className="card-body">
          {err && <div className="alert alert-danger py-2 small">{err}</div>}
          <label className="form-label" htmlFor="pw">Password</label>
          <input id="pw" type="password" className="form-control mb-3" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
          <button className="btn btn-primary w-100" disabled={busy || !pw}>{busy ? 'Checking…' : 'Login'}</button>
        </div>
      </form>
    </div>
  );
}
