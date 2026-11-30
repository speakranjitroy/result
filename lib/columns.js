// Exact Excel headings (in order). `aliases` are extra headings also accepted on upload.
export const COLUMNS = [
  { key: 'rollNo', label: 'Roll No', aliases: ['roll number', 'roll no.', 'rollno'] },
  { key: 'name', label: 'Name', aliases: ['candidate name'] },
  { key: 'category', label: 'Category' },
  { key: 'gender', label: 'Gender' },
  { key: 'region', label: 'Region' },
  { key: 'medium', label: 'Medium' },
  { key: 'vacancyCategory', label: 'Vacancy Category' },
  { key: 'vacancyGender', label: 'Vacancy Gender' },
  { key: 'omrMarks', label: 'OMR Marks' },
  { key: 'experienceScore', label: 'Experience Score' },
  { key: 'totalMarks', label: 'Total Marks' },
  { key: 'cutOffMarks', label: 'Cut-Off Marks', aliases: ['cut off marks', 'cutoff marks', 'cut-off marks (in the above vacancy particulars)'] },
  { key: 'status', label: 'Status' },
];

export const EMPTY_RECORD = Object.fromEntries(COLUMNS.map((c) => [c.key, '']));

export function normHeader(h) {
  return String(h ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

// Name comparison: trim, collapse spaces, uppercase
export function normName(s) {
  return String(s ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function normRoll(s) {
  return String(s ?? '').trim();
}

// Firestore doc ids cannot contain "/"
export function rollToId(roll) {
  return normRoll(roll).replace(/\//g, '_');
}

export function cleanRecord(r) {
  const out = {};
  for (const c of COLUMNS) {
    let v = r?.[c.key];
    v = v === undefined || v === null ? '' : String(v).trim();
    out[c.key] = v;
  }
  out.rollNo = normRoll(out.rollNo);
  out.name = normName(out.name);
  return out;
}

// rows: array of arrays (first row = headings). Returns { records, errors }
export function parseSheetRows(rows) {
  const errors = [];
  if (!rows || rows.length === 0) return { records: [], errors: ['The sheet is empty.'] };

  const headerRow = rows[0].map(normHeader);
  const colIndex = {};
  const missing = [];
  for (const c of COLUMNS) {
    const names = [normHeader(c.label), ...(c.aliases || [])];
    const idx = headerRow.findIndex((h) => names.includes(h));
    if (idx === -1) missing.push(c.label);
    else colIndex[c.key] = idx;
  }
  if (missing.length) {
    return { records: [], errors: [`Missing heading(s): ${missing.join(', ')}`] };
  }

  const records = [];
  const seen = new Set();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] || [];
    if (row.every((v) => String(v ?? '').trim() === '')) continue;
    const raw = {};
    for (const c of COLUMNS) raw[c.key] = row[colIndex[c.key]];
    const rec = cleanRecord(raw);
    if (!rec.rollNo) { errors.push(`Row ${i + 1}: Roll No is empty – skipped.`); continue; }
    if (!rec.name) { errors.push(`Row ${i + 1}: Name is empty – skipped.`); continue; }
    if (seen.has(rec.rollNo)) errors.push(`Row ${i + 1}: duplicate Roll No ${rec.rollNo} – later row wins.`);
    seen.add(rec.rollNo);
    records.push(rec);
  }
  return { records, errors };
}
