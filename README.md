# Ozone NPD stage-gate tracker

Web app for Ozone Corp Pvt Ltd's new product development (NPD) process for safes, from the technical specification sheet through design, BOP development, production, QC gates, certification and market launch.

It runs as a plain website (no build step) on top of [Supabase](https://supabase.com), which provides the database, login with email confirmation, file storage and live updates. Ozone owns the database, the files and this code.

## What it does

- **Stage-gate flow** for fire-resistant and standard safes:
  - Stages 4–18 (material issue → wooden packing) run in sequence.
  - All other stages run in parallel: tech sheet, design, BOP / tools / imports, certification, market pre-launch and closure.
- **Timers and locks:**
  - Every stage has a fixed duration. The NPD head sets the times for the tech sheet, design, the three BOP departments and certification.
  - An ageing clock starts with the stage and never stops; delay is shown once the due date passes.
  - A four-way status: In progress, Review, Hold, Completed.
  - 3 hours after completion a stage locks. Editing it then needs the NPD head's approval, which opens it for 24 hours.
- **QC step on every stage:**
  - A report upload and pass/reject by the inspector.
  - For stages 1, 2 and 4, a remark is enough to pass.
  - A ready-made Excel inspection sheet downloads for each stage, with the project details filled in.
- **Stage 3 (BOP):** three departments (Purchase, Tool room, Import), each with its own timeline, plus a part-by-part exchange of drawings and queries with Design.
- **Optional certification stage** that the NPD head adds per project. It tracks each standard (e.g. IS 550, UL 72, EN 1143-1) with agency, status, certificate number and validity.
- **Data Center per project**, the single source of truth: specification sheets, BOMs, drawings, packaging and launch material. The costing sheet is visible only to the NPD head and PPC.
- **Attachments of any type**, up to 50 MB each: Excel, Word, DXF, PDF, images, video. Larger files can be added as links.
- **Notifications:**
  - An in-app bell and live updates on every screen.
  - Optional desktop alerts.
- **Logins:**
  - Anyone can register with any email address (staff, vendors, consultants).
  - Email is confirmed by a link, then the NPD head approves each person. Until then they see nothing. Non-Ozone addresses are flagged in the Admin panel.
  - The admin panel handles approvals, roles and full JSON backups.
- **Rules enforced by the database, not just the screen:**
  - Stage times and the ageing clock.
  - Locks and "not applicable".
  - Project deletion.
  - Costing visibility, for both the table and the files.
  - Who can see anything at all.

## Project layout

| Path | What it is |
|---|---|
| `index.html` | Page and styles |
| `js/app.js` | Screens, stage definitions and rules |
| `js/backend.js` | Data access: login, tables, files, live updates |
| `config.js` | Supabase URL and anon key (public by design) |
| `supabase/migrations/` | Database schema, security rules, storage bucket |
| `qc/` | QC inspection sheet layouts (`*.json`) and the workbooks (`xlsx/`) |
| `tools/` | Generators for the QC workbooks, local web server |
| `tests/e2e.mjs` | End-to-end test against a local Supabase |
| `docs/` | Go-live guide, testing plan |
| `vendor/` | supabase-js 2.120.1 and ExcelJS 4.4.0, bundled so the app needs no CDN |

## Quick start (local)

Needs Node 22 and Docker.

```bash
npm install
```

```bash
npm run db:start
```

```bash
npm run dev
```

Open http://127.0.0.1:8080. Confirmation mails are caught locally at http://127.0.0.1:54324. Sign up as `manish.s3@ozone-india.com` to become the admin.

Run the full test (resets the local database first):

```bash
npm test
```

## Going live

See [docs/SETUP.md](docs/SETUP.md) to create the Supabase project, configure email and publish the site, and [docs/TESTING.md](docs/TESTING.md) for the test plan before go-live.
