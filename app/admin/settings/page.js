'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';

const FIELDS = [
  { key: 'title', label: 'Institute Name (bold line under logo)' },
  { key: 'subtitle', label: 'Subtitle (line below the name)' },
  { key: 'cardHeading', label: 'Blue card heading (Check page)' },
  { key: 'buttonText', label: 'Button text (Check page)' },
  { key: 'footer1', label: 'Footer line 1 (Result page)' },
  { key: 'footer2', label: 'Footer line 2 – grey (Result page)' },
];

function resizeImage(file, max = 136) {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      return fr.readAsDataURL(file);
    }
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/png'));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function Settings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' }).then((r) => r.json()).then((d) => setS(d.settings));
  }, []);

  async function onLogo(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setS({ ...s, logo: await resizeImage(f) });
    } catch {
      setMsg({ type: 'danger', text: 'Could not read that image.' });
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const r = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s),
    });
    setBusy(false);
    if (r.ok) { setS((await r.json()).settings); setMsg({ type: 'success', text: 'Settings saved.' }); }
    else setMsg({ type: 'danger', text: 'Save failed.' });
  }

  if (!s) return <div>Loading…</div>;

  return (
    <form className="card shadow-sm mx-auto" style={{ maxWidth: 720 }} onSubmit={save}>
      <div className="card-header fw-semibold">Site Settings</div>
      <div className="card-body">
        {msg && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}
        <label className="form-label">Logo</label>
        <div className="d-flex align-items-center gap-3 mb-3">
          {s.logo ? (
            <img src={s.logo} alt="logo" style={{ width: 65, height: 65, objectFit: 'contain', border: '1px solid #ddd' }} />
          ) : (
            <div className="site-logo-placeholder" style={{ margin: 0 }}>Logo I will<br />Enter</div>
          )}
          <input type="file" accept="image/*" className="form-control" onChange={onLogo} />
          {s.logo && <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setS({ ...s, logo: '' })}>Remove</button>}
        </div>
        {FIELDS.map((f) => (
          <div className="mb-3" key={f.key}>
            <label className="form-label">{f.label}</label>
            <input className="form-control" value={s[f.key] ?? ''} onChange={(e) => setS({ ...s, [f.key]: e.target.value })} />
          </div>
        ))}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save Settings'}</button>
      </div>
    </form>
  );
}
