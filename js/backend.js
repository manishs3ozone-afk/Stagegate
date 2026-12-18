/* Ozone NPD tracker: data layer over Supabase (auth, Postgres tables, file storage, live updates). */
(function () {
  const cfg = window.OZONE_CONFIG || {};
  const ok = cfg.supabaseUrl && cfg.supabaseAnonKey && !/YOUR-/.test(cfg.supabaseUrl + cfg.supabaseAnonKey);
  const sb = ok ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
  }) : null;

  const fail = (e) => {
    if (!e) return;
    const m = e.message || String(e);
    const err = new Error(m);
    err.code = e.code || '';
    throw err;
  };
  const one = async (q) => { const { data, error } = await q; fail(error); return data; };
  const site = () => location.origin + location.pathname;

  // Live updates: any change to a table reloads that table (debounced). Data volumes are small.
  const live = new Map();
  function watch(table, load, cb) {
    let t = null;
    const run = async () => { try { cb(await load(), null); } catch (e) { cb(null, e); } };
    live.set(table, () => { clearTimeout(t); t = setTimeout(run, 250); });
    run();
    sb.auth.getSession().then(({ data }) => {
      if (data.session) sb.realtime.setAuth(data.session.access_token);
      sb.channel('live-' + table)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => live.get(table)())
      .subscribe((status) => { if (status === 'SUBSCRIBED') live.get(table)(); });
    });
  }
  // Safety net: refresh every 30 s in case a live event was missed.
  setInterval(() => { if (!document.hidden) for (const f of live.values()) f(); }, 30000);
  // After returning to a tab, pull everything again in case a live event was missed.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) for (const f of live.values()) f(); });

  const safeName = (n) => String(n).normalize('NFKD').replace(/[^\w.\-]+/g, '_').replace(/_+/g, '_').slice(-120);

  window.API = {
    configured: !!sb,
    refresh() { for (const f of live.values()) f(); },
    client: sb,

    /* ---------- auth ---------- */
    async session() { const { data } = await sb.auth.getSession(); return data.session; },
    onAuth(cb) { sb.auth.onAuthStateChange((ev, s) => cb(ev, s)); },
    async signUp(email, password, meta) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: site() } });
      fail(error);
      return data;
    },
    async signIn(email, password) { const { data, error } = await sb.auth.signInWithPassword({ email, password }); fail(error); return data; },
    async signOut() { await sb.auth.signOut(); },
    async resetPassword(email) { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: site() }); fail(error); },
    async setPassword(password) { const { error } = await sb.auth.updateUser({ password }); fail(error); },
    async resendConfirmation(email) { const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: site() } }); fail(error); },

    /* ---------- people ---------- */
    async myProfile(uid) { return one(sb.from('profiles').select('*').eq('id', uid).maybeSingle()); },
    listenProfiles(cb) { watch('profiles', () => one(sb.from('profiles').select('*').order('name')), cb); },
    async updateProfile(id, ch) { return one(sb.from('profiles').update(ch).eq('id', id)); },
    async deleteProfile(id) { return one(sb.from('profiles').delete().eq('id', id)); },
    async requestAccess(name, dept, mobile) { return one(sb.rpc('request_access', { p_name: name, p_dept: dept, p_mobile: mobile })); },

    /* ---------- projects ---------- */
    listenProjects(cb) {
      watch('projects', async () => (await one(sb.from('projects').select('id,data'))).map((r) => ({ ...r.data, id: r.id })), cb);
    },
    async createProject(p) { const { id, ...data } = p; return one(sb.from('projects').insert({ id, data })); },
    async patchProject(id, patch) { return one(sb.rpc('patch_project', { p_id: id, p_patch: patch })); },
    async deleteProject(id) { return one(sb.from('projects').delete().eq('id', id)); },

    /* ---------- costing (head + PPC) ---------- */
    listenCosting(cb) {
      watch('costing', async () => new Map((await one(sb.from('costing').select('project_id,data'))).map((r) => [r.project_id, r.data])), cb);
    },
    async saveCosting(pid, data) { return one(sb.from('costing').upsert({ project_id: pid, data, updated_at: new Date().toISOString() })); },

    /* ---------- settings ---------- */
    listenConfig(cb) { watch('config', async () => (await one(sb.from('config').select('data').eq('id', 'main').maybeSingle()))?.data || null, cb); },
    async saveConfig(data) { return one(sb.from('config').upsert({ id: 'main', data, updated_at: new Date().toISOString() })); },

    /* ---------- notifications ---------- */
    listenNotes(cb) {
      watch('notes', async () => (await one(sb.from('notes').select('*').order('t', { ascending: false }).limit(80)))
        .map((n) => ({ id: n.id, t: n.t, pid: n.pid, pname: n.pname, sid: n.sid, m: n.m, by: n.by_name, to: n.to_name })), cb);
    },
    async addNote(n) { return one(sb.from('notes').insert({ t: n.t, pid: n.pid, pname: n.pname, sid: n.sid, m: n.m, by_name: n.by, to_name: n.to })); },
    async pruneNotes(beforeMs) { return one(sb.from('notes').delete().lt('t', beforeMs)); },

    /* ---------- files ---------- */
    maxFile: 50 * 1024 * 1024,
    async upload(file, folder) {
      const path = folder.replace(/[^\w\/\-]/g, '_') + '/' + Date.now().toString(36) + '-' + safeName(file.name);
      const { error } = await sb.storage.from('files').upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      fail(error);
      return { id: path, sizeBytes: file.size };
    },
    async fileUrl(path, downloadName) {
      const { data, error } = await sb.storage.from('files').createSignedUrl(path, 600, downloadName ? { download: downloadName } : undefined);
      fail(error);
      return data.signedUrl;
    },
    async removeFile(path) { const { error } = await sb.storage.from('files').remove([path]); fail(error); },

    /* ---------- backup ---------- */
    async backup() {
      const [projects, costing, config, notes, profiles] = await Promise.all([
        one(sb.from('projects').select('*')), one(sb.from('costing').select('*')), one(sb.from('config').select('*')),
        one(sb.from('notes').select('*').order('t', { ascending: false }).limit(5000)), one(sb.from('profiles').select('*'))]);
      return { exported: new Date().toISOString(), projects, costing, config, notes, profiles };
    }
  };
})();
