// End-to-end test against a local Supabase stack (`npx supabase start`).
// Run: npm test   (serves the app on 127.0.0.1:8080 and drives Chromium)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const MAIL = process.env.MAILPIT_URL || 'http://127.0.0.1:54324';
const ANON = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';
const APP = 'http://127.0.0.1:8080/';
const PW = 'Test-pass-2026';
const run = Date.now().toString(36);
const ADMIN = 'manish.s3@ozone-india.com';
const AJAY = `ajay.${run}@ozone-india.com`;
const ASHISH = `ashish.${run}@ozone-india.com`;

// ---------- static server; config.js points at the local stack
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.css': 'text/css' };
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, APP).pathname);
  if (p === '/') p = '/index.html';
  if (p === '/config.js') {
    res.writeHead(200, { 'content-type': 'text/javascript' });
    return res.end(`window.OZONE_CONFIG={supabaseUrl:${JSON.stringify(API)},supabaseAnonKey:${JSON.stringify(ANON)}};`);
  }
  try { const b = await readFile(join(ROOT, p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(8080, '127.0.0.1', r));

// ---------- helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, what, ms = 15000) {
  const end = Date.now() + ms; let last;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(250); }
  throw new Error('Timed out waiting for ' + what + (last ? ': ' + last.message : ''));
}
async function mailLink(to, kind) {
  return until(async () => {
    const r = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent('to:' + to)}`)).json();
    for (const m of r.messages || []) {
      const full = await (await fetch(`${MAIL}/api/v1/message/${m.ID}`)).json();
      const body = (full.HTML || '') + (full.Text || '');
      const links = [...body.matchAll(/https?:\/\/[^\s"'<>]+verify\?[^\s"'<>]+/g)].map((x) => x[0].replace(/&amp;/g, '&'));
      const l = links.find((x) => x.includes('type=' + kind));
      if (l) return l;
    }
  }, `${kind} mail for ${to}`, 20000);
}
async function rest(token, path, opts = {}) {
  const r = await fetch(`${API}/rest/v1/${path}`, { ...opts, headers: { apikey: ANON, Authorization: 'Bearer ' + token, 'content-type': 'application/json', ...(opts.headers || {}) } });
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null };
}
const tokenOf = (page) => page.evaluate(async () => (await API.session())?.access_token);
const errors = [];
let step = 0;
const ok = (m) => console.log(`  ✓ ${++step}. ${m}`);

const browser = await chromium.launch();
const pages = [];
async function newUser() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|WebSocket connection to/.test(m.text())) errors.push(m.text()); });
  page.on('dialog', (d) => d.dismiss());
  pages.push(page);
  return page;
}
async function signUp(page, email, name, dept) {
  await page.goto(APP);
  await page.click('[data-auth=signup]');
  await page.fill('[name=email]', email);
  await page.fill('[name=pw]', PW);
  await page.fill('[name=pw2]', PW);
  if (name) {
    if (await page.locator(`[name=pick] option:text-is("${name}")`).count()) await page.selectOption('[name=pick]', name);
    else { await page.selectOption('[name=pick]', '__new'); await page.fill('[name=fullname]', name); }
    await page.fill('[name=dept]', dept);
  }
  await page.click('#auth .pri');
}
async function openLink(page, link) {
  await page.goto(link);
  await until(() => page.evaluate(async () => !!window.API && !!(await API.session())), 'session from email link');
}
const signIn = async (page, email) => {
  await page.goto(APP);
  await page.fill('[name=email]', email); await page.fill('[name=pw]', PW); await page.click('#auth .pri');
};
const dlg = async (page, fields, btn = 'dialog .pri') => {
  for (const [k, v] of Object.entries(fields)) {
    const el = page.locator(`dialog [name=${k}]`);
    if (await el.evaluate((e) => e.tagName) === 'SELECT') await el.selectOption(v); else await el.fill(String(v));
  }
  await page.click(btn);
};

try {
  console.log('Ozone NPD end-to-end test');
  await fetch(`${MAIL}/api/v1/messages`, { method: 'DELETE' });
  // 1. Any email can register, but sees nothing until approved
  const OUT = `vendor.${run}@gmail.com`;
  const outsider = await newUser();
  await signUp(outsider, OUT, 'Sanju', 'Vendor');
  await outsider.waitForSelector('text=Check your mailbox');
  await openLink(outsider, await mailLink(OUT, 'signup'));
  await outsider.goto(APP);
  await outsider.waitForSelector('text=Waiting for approval');
  assert.deepEqual((await rest(await tokenOf(outsider), 'projects?select=id')).body, [], 'unapproved outsider sees no projects');
  const bad = await fetch(`${API}/auth/v1/signup`, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json' }, body: JSON.stringify({ email: 'not-an-email', password: PW }) });
  assert.notEqual(bad.status, 200, 'invalid address refused');
  ok('outside email registers and confirms, but waits for approval and sees no data');

  // 2. Admin signs up, confirms by mail, is admin straight away
  const man = await newUser();
  const exists = (await (await fetch(`${API}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json' }, body: JSON.stringify({ email: ADMIN, password: PW }) })).json()).access_token;
  if (!exists) {
    await signUp(man, ADMIN, null, null); // the head types only email and password
    await man.waitForSelector('text=Check your mailbox');
    await openLink(man, await mailLink(ADMIN, 'signup'));
    await man.goto(APP);
  } else await signIn(man, ADMIN);
  await man.waitForSelector('#navadmin:not([hidden])', { timeout: 15000 });
  ok('Manish confirms his email and is admin at once');

  // 3. Ajay registers, confirms, waits for approval
  const ajay = await newUser();
  await signUp(ajay, AJAY, 'Ajay', 'Quality');
  await ajay.waitForSelector('text=Check your mailbox');
  await signIn(ajay, AJAY);
  await ajay.waitForSelector('text=not confirmed yet');
  await openLink(ajay, await mailLink(AJAY, 'signup'));
  await ajay.goto(APP);
  await ajay.waitForSelector('text=Waiting for approval');
  let tAjay = await tokenOf(ajay);
  assert.deepEqual((await rest(tAjay, 'projects?select=id')).body, [], 'pending user sees no projects');
  ok('Ajay confirms by mail, waits for approval and sees no data');

  // 4. Manish sees the request and approves it
  await man.goto(APP + '#admin');
  await man.waitForSelector(`tr:has-text("${AJAY}")`, { timeout: 45000 });
  await man.waitForSelector(`tr:has-text("${AJAY}") >> text=Email confirmed`, { timeout: 45000 });
  await man.waitForSelector(`tr:has-text("${OUT}") >> text=Outside Ozone`, { timeout: 45000 });
  assert.equal(await man.locator(`tr:has-text("${AJAY}") >> text=Outside Ozone`).count(), 0);
  await man.click(`tr:has-text("${AJAY}") [data-ad=approve]`);
  await dlg(man, { name: 'Ajay' });
  await ajay.waitForSelector('#newp:not([hidden])', { timeout: 30000 });
  ok('Manish sees the outside request flagged, approves Ajay; Ajay gets in without reloading');

  // 5. Ashish (PPC) registers and is approved
  const ash = await newUser();
  await signUp(ash, ASHISH, 'Ashish', 'PPC');
  await openLink(ash, await mailLink(ASHISH, 'signup'));
  await ash.goto(APP);
  await ash.waitForSelector('text=Waiting for approval');
  await man.goto(APP + '#admin');
  await man.click(`tr:has-text("${ASHISH}") [data-ad=approve]`);
  await dlg(man, { name: 'Ashish' });
  await ash.waitForSelector('#newp:not([hidden])', { timeout: 30000 });
  ok('Ashish (PPC) approved');

  // 6. Manish creates a fire-safe project with times
  await man.goto(APP + '#pipeline');
  await man.click('#newp');
  await dlg(man, { name: 'Test Fire Safe ' + run, type: 'fire', no: 'NPD-' + run, dt: 2, dd: 6 });
  await man.waitForSelector('[data-s=tech]');
  const pid = (await man.evaluate(() => location.hash)).slice(1);
  ok('project created: ' + pid);

  // 7. Live update reaches Ajay
  await ajay.goto(APP + '#' + pid);
  await ajay.waitForSelector('[data-s=tech]');
  await man.click('[data-s=tech] .seg [data-st=wip]');
  await until(async () => (await ajay.textContent('[data-s=tech] .st-top')).includes('In progress'), 'live status on Ajay');
  ok('status change shows on another user’s screen live');

  // 8. Any file type can be attached (Excel)
  const xlsx = await readFile(join(ROOT, 'qc/xlsx/01 Technical spec sheet.xlsx'));
  const [chooser] = await Promise.all([man.waitForEvent('filechooser'), man.click('[data-s=tech] [data-up=work]')]);
  await chooser.setFiles({ name: 'Tech spec.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: xlsx });
  await man.waitForSelector('[data-s=tech] a[data-file]:has-text("Tech spec.xlsx")', { timeout: 20000 });
  const [fdl] = await Promise.all([man.waitForEvent('download'), man.click('[data-s=tech] a[data-file]:has-text("Tech spec.xlsx")')]);
  assert.equal(fdl.suggestedFilename(), 'Tech spec.xlsx');
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');
  const [ch2] = await Promise.all([man.waitForEvent('filechooser'), man.click('[data-s=tech] [data-up=work]')]);
  await ch2.setFiles({ name: 'Drawing.pdf', mimeType: 'application/pdf', buffer: pdf });
  await man.waitForSelector('[data-s=tech] a[data-file]:has-text("Drawing.pdf")', { timeout: 20000 });
  const [popup] = await Promise.all([man.waitForEvent('popup'), man.click('[data-s=tech] a[data-file]:has-text("Drawing.pdf")')]);
  // (headless Chromium has no PDF viewer, so there the new tab downloads it instead)
  await Promise.race([until(() => popup.url().includes('/storage/v1/object/sign/'), 'PDF opens in a new tab'), popup.waitForEvent('download', { timeout: 15000 })]);
  await popup.close();
  ok('Excel file uploaded and downloads with its name; PDF opens in a new tab');

  // 9. QC inspection sheet downloads as a real Excel file
  const [dl] = await Promise.all([man.waitForEvent('download'), man.click('[data-s=tech] [data-qx]')]);
  assert.match(dl.suggestedFilename(), /^01 Technical spec sheet - Test Fire Safe .*\.xlsx$/);
  const buf = await (await import('node:fs/promises')).readFile(await dl.path());
  assert.equal(buf.subarray(0, 2).toString(), 'PK');
  ok('QC sheet downloads as .xlsx with the project name');

  // 10. Server-side rules hold even outside the app
  tAjay = await tokenOf(ajay);
  let r = await rest(tAjay, 'rpc/patch_project', { method: 'POST', body: JSON.stringify({ p_id: pid, p_patch: { days: { tech: 99 } } }) });
  assert.equal(r.status, 403, 'non-admin cannot set times: ' + JSON.stringify(r.body));
  r = await rest(tAjay, 'rpc/patch_project', { method: 'POST', body: JSON.stringify({ p_id: pid, p_patch: { stages: { tech: { startTs: Date.now() } } } }) });
  assert.equal(r.status, 403, 'ageing clock cannot be reset');
  r = await rest(tAjay, 'projects?id=eq.' + pid, { method: 'DELETE', headers: { Prefer: 'return=representation' } });
  assert.deepEqual(r.body, [], 'non-admin cannot delete');
  r = await rest(tAjay, 'rpc/patch_project', { method: 'POST', body: JSON.stringify({ p_id: pid, p_patch: { stages: { tech: { rem: 'checked by API' } } } }) });
  assert.equal(r.status, 200, 'normal edits still work');
  r = await rest(tAjay, 'projects', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ id: 'p-sneaky-' + run, data: { name: 'x', days: { tech: 1 }, cert: true } }) });
  assert.equal(r.status, 201); assert.equal(r.body[0].data.days, undefined, 'times stripped on create'); assert.equal(r.body[0].data.cert, undefined);
  await rest(await tokenOf(man), 'projects?id=eq.p-sneaky-' + run, { method: 'DELETE' });
  ok('times, ageing clock, delete and new-project times are protected by the database');

  // 11. Tech sheet: completion → Manish passes the gate with a remark
  await man.click('[data-s=tech] .seg [data-st=done]');
  await man.click('dialog .pri');
  await man.waitForSelector('[data-s=tech] [data-qr]');
  await man.fill('[data-s=tech] [data-qr]', 'Spec matches customer brief');
  await man.click('[data-s=tech] [data-a=ok]');
  await man.waitForSelector('[data-s=tech] .chip:has-text("Gate passed")');
  ok('tech sheet completed and passed with a QC remark');

  // 12. Sequence: laser waits for material issue; design runs in parallel
  assert.equal(await man.$eval('[data-s=laser] .seg [data-st=wip]', (e) => e.disabled), true);
  assert.equal(await man.$eval('[data-s=mat] .seg [data-st=wip]', (e) => e.disabled), false);
  assert.equal(await man.$eval('[data-s=launch] .seg [data-st=wip]', (e) => e.disabled), false);
  ok('production stages run in sequence, other stages in parallel');

  // 13. Costing is only for Manish and PPC
  await man.click('#dcbtn');
  await man.waitForSelector('[data-dc=costing]');
  const [c2] = await Promise.all([man.waitForEvent('filechooser'), man.click('[data-dc=costing] [data-dcup]')]);
  await c2.setFiles({ name: 'Costing.xlsx', mimeType: 'application/octet-stream', buffer: xlsx });
  await man.waitForSelector('[data-dc=costing] a:has-text("Costing.xlsx")', { timeout: 20000 });
  const tAsh = await tokenOf(ash);
  await until(async () => (await rest(tAsh, 'costing?select=project_id')).body.length > 0, 'PPC sees costing');
  tAjay = await tokenOf(ajay);
  assert.deepEqual((await rest(tAjay, 'costing?select=project_id')).body, [], 'Ajay must not see costing');
  const path = (await rest(tAsh, 'costing?select=data')).body[0].data.files[0].id;
  const sign = (t) => fetch(`${API}/storage/v1/object/sign/files/${path}`, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ expiresIn: 60 }) });
  assert.equal((await sign(tAsh)).status, 200, 'PPC can open costing file');
  assert.notEqual((await sign(tAjay)).status, 200, 'Ajay cannot open costing file');
  ok('costing sheet visible to Manish and PPC only (table and file)');

  // 14. Notifications reach the bell
  await ajay.goto(APP + '#pipeline');
  await ajay.click('#bell');
  await ajay.waitForSelector('#nplist a');
  ok('notifications listed in the bell');

  // 15. Disabling a user cuts access
  await man.goto(APP + '#admin');
  await man.click(`tr:has-text("${AJAY}") [data-ad=toggle]`);
  await until(async () => (await rest(await tokenOf(ajay), 'projects?select=id')).body.length === 0, 'disabled user loses data');
  ok('disabled user loses access immediately');

  // 16. Password reset by mail
  const fresh = await newUser();
  await fresh.goto(APP);
  await fresh.click('[data-auth=forgot]');
  await fresh.fill('[name=email]', ASHISH);
  await fresh.click('#auth .pri');
  await fresh.waitForSelector('text=Check your mailbox');
  await fresh.goto(await mailLink(ASHISH, 'recovery'));
  await fresh.waitForSelector('text=Set a new password');
  await fresh.fill('[name=pw]', PW + '!'); await fresh.fill('[name=pw2]', PW + '!');
  await fresh.click('#auth .pri');
  await fresh.waitForSelector('#newp:not([hidden])', { timeout: 15000 });
  ok('password reset by mail works');

  // 17. Phone layout renders without errors
  await man.setViewportSize({ width: 390, height: 860 });
  await man.goto(APP + '#' + pid);
  await man.waitForSelector('[data-s=tech]');
  await man.screenshot({ path: join(ROOT, 'tests', 'last-phone.png') });
  await man.setViewportSize({ width: 1280, height: 1000 });
  await man.screenshot({ path: join(ROOT, 'tests', 'last-desktop.png') });
  ok('phone and desktop layouts render');

  assert.deepEqual(errors, [], 'browser errors: ' + errors.join(' | '));
  console.log(`\nAll ${step} checks passed.`);
} catch (e) {
  console.error('\nFAILED at step ' + (step + 1) + ': ' + e.message);
  if (errors.length) console.error('Browser errors:', errors);
  for (const [i, pg] of pages.entries()) { try { console.error(`--- page ${i} ${pg.url()}\n` + (await pg.textContent('#main')).slice(0, 300)); await pg.screenshot({ path: join(ROOT, 'tests', `fail-${i}.png`) }); } catch {} }
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
