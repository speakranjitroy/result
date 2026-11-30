// Data layer. Uses Firebase Firestore when FIREBASE_* env vars are set,
// otherwise a local JSON file (data/db.json) for testing on your own computer.
import { rollToId, cleanRecord } from './columns';

export const DEFAULT_SETTINGS = {
  logo: '',
  title: '{Text I will Enter}',
  subtitle: '{Text I will enter}',
  cardHeading: 'Check Your Result',
  buttonText: 'Check Your Result',
  footer1: '{Text I will enter}',
  footer2: '{Text I will enter}',
};

const useFirebase = !!(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);

/* ---------------- Firestore backend ---------------- */
let _fs;
async function fs() {
  if (_fs) return _fs;
  const admin = (await import('firebase-admin')).default;
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  }
  _fs = admin.firestore();
  return _fs;
}

const firestoreDb = {
  async getResult(roll) {
    const id = rollToId(roll);
    if (!id) return null;
    const snap = await (await fs()).collection('results').doc(id).get();
    return snap.exists ? snap.data() : null;
  },
  async listResults() {
    const snap = await (await fs()).collection('results').get();
    return snap.docs.map((d) => d.data());
  },
  async upsertMany(records) {
    const db = await fs();
    for (let i = 0; i < records.length; i += 400) {
      const batch = db.batch();
      for (const r of records.slice(i, i + 400)) batch.set(db.collection('results').doc(rollToId(r.rollNo)), r);
      await batch.commit();
    }
    return records.length;
  },
  async deleteResult(roll) {
    await (await fs()).collection('results').doc(rollToId(roll)).delete();
  },
  async deleteAll() {
    const db = await fs();
    let n = 0;
    while (true) {
      const snap = await db.collection('results').limit(400).get();
      if (snap.empty) break;
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      n += snap.size;
    }
    return n;
  },
  async getSettings() {
    const snap = await (await fs()).collection('settings').doc('site').get();
    return { ...DEFAULT_SETTINGS, ...(snap.exists ? snap.data() : {}) };
  },
  async saveSettings(s) {
    await (await fs()).collection('settings').doc('site').set(s, { merge: true });
  },
};

/* ---------------- Local JSON backend (dev only) ---------------- */
async function readLocal() {
  const { readFile } = await import('fs/promises');
  try {
    return JSON.parse(await readFile(localPath(), 'utf8'));
  } catch {
    return { results: {}, settings: {} };
  }
}
async function writeLocal(data) {
  const { writeFile, mkdir } = await import('fs/promises');
  const path = await import('path');
  await mkdir(path.dirname(localPath()), { recursive: true });
  await writeFile(localPath(), JSON.stringify(data, null, 2));
}
function localPath() {
  return `${process.cwd()}/data/db.json`;
}

const localDb = {
  async getResult(roll) {
    const d = await readLocal();
    return d.results[rollToId(roll)] || null;
  },
  async listResults() {
    return Object.values((await readLocal()).results);
  },
  async upsertMany(records) {
    const d = await readLocal();
    for (const r of records) d.results[rollToId(r.rollNo)] = r;
    await writeLocal(d);
    return records.length;
  },
  async deleteResult(roll) {
    const d = await readLocal();
    delete d.results[rollToId(roll)];
    await writeLocal(d);
  },
  async deleteAll() {
    const d = await readLocal();
    const n = Object.keys(d.results).length;
    d.results = {};
    await writeLocal(d);
    return n;
  },
  async getSettings() {
    return { ...DEFAULT_SETTINGS, ...(await readLocal()).settings };
  },
  async saveSettings(s) {
    const d = await readLocal();
    d.settings = { ...d.settings, ...s };
    await writeLocal(d);
  },
};

export const db = useFirebase ? firestoreDb : localDb;
export const usingFirebase = useFirebase;

export function sanitizeSettings(input) {
  const out = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) {
    if (input?.[k] === undefined) continue;
    let v = String(input[k]);
    if (k === 'logo') {
      if (v && !/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/.test(v)) continue;
      if (v.length > 700_000) continue;
    } else {
      v = v.slice(0, 300);
    }
    out[k] = v;
  }
  return out;
}

export { cleanRecord };
