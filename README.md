# Result Portal

Students enter **Roll Number + Candidate Name + a maths check** and see their result.
Admins upload an Excel file or enter results by hand.

| Page | URL |
|---|---|
| Check Result (students) | `/` |
| Result Details | `/result` (opens automatically after a successful check) |
| Admin login | `/admin/login` |
| Results Dashboard (view / search / edit / delete / export) | `/admin/results` |
| Enter / Upload Results (manual form + Excel upload + template) | `/admin/entry` |
| Site Settings (logo, institute name, subtitle, card/button text, footer) | `/admin/settings` |

## Excel format
The first sheet's first row must contain these headings (any order; spaces and capitals are ignored):

`Roll No | Name | Category | Gender | Region | Medium | Vacancy Category | Vacancy Gender | OMR Marks | Experience Score | Total Marks | Cut-Off Marks | Status`

Use **Admin → Enter / Upload Results → Download Excel Template** to get a ready-made file.
If you upload a row whose Roll No already exists, it replaces the old one.
Students must type their name exactly as it appears in the sheet. Capitals and extra spaces don't matter.

## Run on your computer
```bash
npm install
cp .env.local.example .env.local   # then edit ADMIN_PASSWORD etc.
npm run dev                        # http://localhost:3000
```
If the FIREBASE_* values are empty, the data is kept in `data/db.json`. That's for local testing only.

## Set up Firebase (required for the live site)
1. Go to https://console.firebase.google.com and click **Add project**.
2. **Build → Firestore Database → Create database** (Production mode, choose a region near you, e.g. `asia-south1`).
3. In **Firestore → Rules**, paste the contents of `firestore.rules` and click Publish.
4. Go to **Project settings (gear) → Service accounts → Generate new private key**. A JSON file downloads.
5. Copy these from the JSON into your env vars:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (the whole `-----BEGIN PRIVATE KEY-----...` text)

Keep that JSON file private and never commit it.

## Deploy on Vercel
1. Push this folder to a GitHub repository, then **Import** it at https://vercel.com/new.
2. Under **Environment Variables**, add:
   `ADMIN_PASSWORD`, `SESSION_SECRET`, `CAPTCHA_SECRET`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`.
   For the two secrets, use long random strings, e.g. the output of `openssl rand -hex 32`.
3. Click Deploy. You can add your own domain under Project → Settings → Domains.

## Security notes
- Students never get direct database access. Every lookup goes through the server and needs the right Roll No, Name **and** captcha answer, and it returns only that one candidate's result.
- The admin pages and APIs are protected by `ADMIN_PASSWORD`, and a login lasts 12 hours.
