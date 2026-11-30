'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { COLUMNS } from '@/lib/columns';

export default function ResultsDashboard() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [health, setHealth] = useState(null);

  async function load() {
    const r = await fetch('/api/admin/results', { cache: 'no-store' });
    if (r.status === 401) return (window.location.href = '/admin/login');
    if (!r.ok) { setRows([]); setMsg('Could not load results from the database.'); return; }
    setRows((await r.json()).results || []);
  }
  useEffect(() => {
    load();
    fetch('/api/admin/health', { cache: 'no-store' }).then((r) => r.json()).then(setHealth).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => COLUMNS.some((c) => String(r[c.key] ?? '').toLowerCase().includes(s)));
  }, [rows, q]);

  async function del(roll) {
    if (!confirm(`Delete result of Roll No ${roll}?`)) return;
    await fetch(`/api/admin/results?roll=${encodeURIComponent(roll)}`, { method: 'DELETE' });
    setMsg(`Deleted ${roll}.`);
    load();
  }

  async function delAll() {
    const t = prompt('This will delete ALL results. Type DELETE to confirm.');
    if (t !== 'DELETE') return;
    const r = await fetch('/api/admin/results?all=yes', { method: 'DELETE' });
    const d = await r.json();
    setMsg(`Deleted ${d.deleted ?? 0} results.`);
    load();
  }

  async function exportExcel() {
    const XLSX = await import('xlsx');
    const data = [COLUMNS.map((c) => c.label), ...(rows || []).map((r) => COLUMNS.map((c) => r[c.key] ?? ''))];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(data), 'Results');
    XLSX.writeFile(wb, 'results-export.xlsx');
  }

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <h4 className="mb-0 me-auto">Results Dashboard</h4>
        <span className="badge text-bg-secondary fs-6">{rows ? `${filtered.length} / ${rows.length}` : '…'}</span>
        <Link href="/admin/entry" className="btn btn-primary btn-sm">+ Add / Upload</Link>
        <button className="btn btn-outline-success btn-sm" onClick={exportExcel} disabled={!rows?.length}>Export Excel</button>
        <button className="btn btn-outline-danger btn-sm" onClick={delAll} disabled={!rows?.length}>Delete All</button>
      </div>
      {health && !health.ok && (
        <div className="alert alert-danger small">
          <strong>Database connection failed:</strong> {health.error}
        </div>
      )}
      {health?.backend === 'local-file' && (
        <div className="alert alert-warning small">{health.note}</div>
      )}
      {msg && <div className="alert alert-info py-2 small">{msg}</div>}
      <input className="form-control mb-3" placeholder="Search by roll no, name, status…" value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="table-responsive bg-white border rounded">
        <table className="table table-sm table-striped table-hover mb-0 admin-table">
          <thead className="table-dark">
            <tr>
              {COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={COLUMNS.length + 1} className="text-center py-4">Loading…</td></tr>}
            {rows && filtered.length === 0 && <tr><td colSpan={COLUMNS.length + 1} className="text-center py-4 text-muted">No results.</td></tr>}
            {filtered.slice(0, 1000).map((r) => (
              <tr key={r.rollNo}>
                {COLUMNS.map((c) => <td key={c.key}>{r[c.key]}</td>)}
                <td className="text-end">
                  <Link className="btn btn-outline-primary btn-sm py-0 me-1" href={`/admin/entry?roll=${encodeURIComponent(r.rollNo)}`}>Edit</Link>
                  <button className="btn btn-outline-danger btn-sm py-0" onClick={() => del(r.rollNo)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > 1000 && <div className="small text-muted mt-2">Showing first 1000 matches – use search to narrow down.</div>}
    </div>
  );
}
