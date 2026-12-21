# Go-live guide

This takes about an hour for someone in Ozone IT. Create every account in Ozone's name, with company billing, so the company owns the data.

## 1. Create the Supabase project

1. Sign up at https://supabase.com with a company email and create an organization named "Ozone Corp".
2. Create a project:
   - Name: `ozone-npd`.
   - Region: **Mumbai (ap-south-1)**.
   - Database password: generate a strong one and store it in the company password manager.
3. Plan: the Free plan is fine for a trial. For real use choose **Pro**. Free projects pause after a period of inactivity and have no daily backups. Check current prices on supabase.com/pricing.

## 2. Create the database

Use either of these two ways.

**Option A: SQL editor (no tools needed)**
1. Open **SQL Editor** in the Supabase dashboard.
2. Paste the whole of `supabase/migrations/20261218000000_init.sql`.
3. Click **Run**. It should finish without errors.

**Option B: command line**

```bash
npx supabase login
```

```bash
npx supabase link --project-ref YOUR-PROJECT-REF
```

```bash
npx supabase db push
```

The admin email lives in the `app_settings` table (default `manish.s3@ozone-india.com`); change it in **Table Editor › app_settings** before anyone signs up. Registration is open to any email address and every person needs the NPD head's approval. To allow only one company domain, set `email_domain` in the same row, e.g. `ozone-india.com`.

## 3. Login and email settings

In **Authentication**:

1. **Sign In / Providers › Email:** keep Email enabled and turn on **Confirm email**.
2. **URL Configuration:**
   - Site URL: the address where the app will live, e.g. `https://npd.ozone-india.com/`.
   - Redirect URLs: add the same address followed by `**`.
3. **Emails › SMTP Settings:** enter the company mail server. Get these values from IT or the Microsoft 365 / Google Workspace admin:
   - Host, port, user and password.
   - Sender `npd@ozone-india.com`, sender name "Ozone NPD".

   This step is required. Supabase's built-in mailer sends only a few mails an hour and is meant for testing.
4. **Emails › Templates** (optional): adjust the wording of "Confirm signup" and "Reset password".

## 4. Publish the website

The app is a static folder. Any static host works.

**GitHub Pages (workflow included)**
1. Put the project URL and publishable key in `config.js` (or set repository variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings › Secrets and variables › Actions › Variables**):
   - `SUPABASE_URL`: from **Project Settings › API**, e.g. `https://abcd1234.supabase.co`.
   - `SUPABASE_ANON_KEY`: the anon / publishable key on the same page. It is public by design; the database rules protect the data.
2. Open **Settings › Pages** and set Source to **GitHub Actions**.
3. Push to `main`, or run the **Deploy** workflow by hand. The site address appears in the workflow summary.

GitHub Pages on a private repository needs a paid GitHub plan. If you don't have one, use Netlify, Cloudflare Pages or Vercel (all have free tiers):
- Upload the folder: `index.html`, `favicon.svg`, `js/`, `vendor/`, `qc/` and a `config.js` with your two values.
- Or connect the repository with no build command.

**Company domain (recommended):** ask IT to point `npd.ozone-india.com` at the host with a CNAME record, and turn on HTTPS. Then update the Site URL in step 3.

## 5. First logins

1. Manish opens the site, chooses **Create a login** and registers with `manish.s3@ozone-india.com`.
2. He confirms through the mailed link. He becomes admin at once.
3. Send the link to the team. Each person:
   - Registers with their own email (Ozone staff, vendors and consultants alike; non-Ozone addresses are flagged for you).
   - Chooses their name in the list.
   - Confirms their email.
4. Manish approves each person in **Admin panel**. The name chosen there decides which stages belong to them.
   - PPC (Ashish, or anyone whose department contains "PPC") can see costing sheets.
5. Open **Process, durations & team** and set the stage durations.

## 6. Running it

- **Backups:**
  - Pro plan projects are backed up daily by Supabase.
  - In addition, Manish can download a full JSON backup from the Admin panel at any time. Keep one copy each week on the company drive.
- **Leavers:** disable them in the Admin panel. Their history stays.
- **Notifications:** people can turn on desktop alerts from the bell.
- **Updates:** changes to the database go in a new file in `supabase/migrations/` and are applied with `npx supabase db push`. Website changes deploy on push to `main`.
