'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { COLUMNS, EMPTY_RECORD, parseSheetRows } from '@/lib/columns';

export default function EntryPage() {
  return (
    <Suspense fallback={null}>
      <Entry />
    </Suspense>
  );
}

function Entry() {
  const params = useSearchParams();
  const editRoll = params.get('roll');
  return (
    <div className="row g-4">
      <div className="col-lg-6"><ManualForm editRoll={editRoll} /></div>
      <div className="col-lg-6"><ExcelUpload /></div>
    </div>
  );
}

function ManualForm({ editRoll }) {
  const [rec, setRec] = useState(EMPTY_RECORD);
  const [original, setOriginal] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editRoll) return;
    fetch('/api/admin/results', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const found = (d.results || []).find((x) => x.rollNo === editRoll);
        if (found) { setRec({ ...EMPTY_RECORD, ...found }); setOriginal(found.rollNo); }
      });
  }, [editRoll]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r = await fetch('/api/admin/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ record: rec, originalRoll: original }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg({ type: 'danger', text: d.error });
    setMsg({ type: 'success', text: `Saved result for Roll No ${d.record.rollNo}.` });
    if (!original) setRec(EMPTY_RECORD);
    else setOriginal(d.record.rollNo);
  }

  return (
    <form className="card shadow-sm" onSubmit={save}>
      <div className="card-header fw-semibold">{original ? `Edit Result – ${original}` : 'Enter Result Manually'}</div>
      <div className="card-body">
        {msg && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}
        <div className="row g-2">
          {COLUMNS.map((c) => (
            <div className={c.key === 'status' || c.key === 'name' ? 'col-12' : 'col-sm-6'} key={c.key}>
              <label className="form-label small mb-1">{c.label}{(c.key === 'rollNo' || c.key === 'name') && ' *'}</label>
              <input
                className="form-control form-control-sm"
                value={rec[c.key] ?? ''}
                onChange={(e) => setRec({ ...rec, [c.key]: c.key === 'name' ? e.target.value.toUpperCase() : e.target.value })}
                placeholder={c.key === 'status' ? 'e.g. CALLED FOR PRELIMINARY INTERVIEW' : ''}
              />
            </div>
          ))}
        </div>
        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save Result'}</button>
          {original && <a className="btn btn-outline-secondary" href="/admin/entry">New Entry</a>}
        </div>
      </div>
    </form>
  );
}

function ExcelUpload() {
  const [parsed, setParsed] = useState(null);
  const [fileName, setFileName] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');

  async function downloadTemplate() {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.aoa_to_sheet([
      COLUMNS.map((c) => c.label),
      ['1001', 'RAHUL KUMAR', 'GEN', 'MALE', 'KOLKATA', 'ENGLISH', 'UR', 'FEMALE', 40, 0, 40, 40, 'CALLED FOR PRELIMINARY INTERVIEW'],
    ]);
    ws['!cols'] = COLUMNS.map((c) => ({ wch: Math.max(12, c.label.length + 2) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');
    XLSX.writeFile(wb, 'result-template.xlsx');
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    setMsg(null);
    setParsed(null);
    if (!file) return;
    setFileName(file.name);
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
      setParsed(parseSheetRows(rows));
    } catch (err) {
      setMsg({ type: 'danger', text: 'Could not read this file. Please upload a valid .xlsx / .xls / .csv file.' });
    }
  }

  async function importAll() {
    if (!parsed?.records.length) return;
    setBusy(true);
    setMsg(null);
    let saved = 0;
    try {
      for (let i = 0; i < parsed.records.length; i += 500) {
        setProgress(`Uploading ${i + 1}–${Math.min(i + 500, parsed.records.length)} of ${parsed.records.length}…`);
        const r = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ records: parsed.records.slice(i, i + 500) }),
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Upload failed');
        saved += d.saved;
      }
      setMsg({ type: 'success', text: `Imported ${saved} results successfully.` });
      setParsed(null);
    } catch (err) {
      setMsg({ type: 'danger', text: `${err.message}. ${saved} results were saved before the error.` });
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-header fw-semibold">Upload Excel File</div>
      <div className="card-body">
        <p className="small text-muted mb-2">The first sheet must have these headings in row 1 (order doesn’t matter):</p>
        <div className="d-flex flex-wrap gap-1 mb-3">
          {COLUMNS.map((c) => <code key={c.key} className="border rounded px-1 small">{c.label}</code>)}
        </div>
        <p className="small text-muted">Existing results with the same Roll No are replaced.</p>
        <button type="button" className="btn btn-outline-success btn-sm mb-3" onClick={downloadTemplate}>⬇ Download Excel Template</button>

        <input type="file" className="form-control mb-3" accept=".xlsx,.xls,.csv" onChange={onFile} disabled={busy} />

        {msg && <div className={`alert alert-${msg.type} py-2 small`}>{msg.text}</div>}

        {parsed && (
          <>
            {parsed.errors.length > 0 && (
              <div className="alert alert-warning py-2 small" style={{ maxHeight: 160, overflow: 'auto' }}>
                {parsed.errors.map((er, i) => <div key={i}>{er}</div>)}
              </div>
            )}
            {parsed.records.length > 0 && (
              <>
                <div className="small mb-2"><strong>{parsed.records.length}</strong> valid rows found in <em>{fileName}</em>. Preview:</div>
                <div className="table-responsive border rounded mb-3" style={{ maxHeight: 260 }}>
                  <table className="table table-sm mb-0 admin-table">
                    <thead className="table-light"><tr>{COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
                    <tbody>
                      {parsed.records.slice(0, 20).map((r) => (
                        <tr key={r.rollNo}>{COLUMNS.map((c) => <td key={c.key}>{r[c.key]}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="btn btn-primary" onClick={importAll} disabled={busy}>
                  {busy ? progress : `Import ${parsed.records.length} Results`}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
