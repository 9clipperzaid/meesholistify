// Talks to the same Supabase project as the website, signed in as the same user.
// Row-level security on the `templates` table means each user only ever sees their own templates.
(() => {
  const CFG = window.LD_CONFIG || {};
  const base = (CFG.supabaseUrl || "").replace(/\/$/, "");
  const key = CFG.supabaseAnonKey || "";

  const configured = () => Boolean(base && key);

  async function getSession() {
    const { session } = await chrome.storage.local.get("session");
    return session || null;
  }
  async function setSession(session) {
    if (session) await chrome.storage.local.set({ session });
    else await chrome.storage.local.remove(["session", "templatesCache"]);
  }

  async function readJson(res) {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  function friendly(res, body) {
    const msg = (body && (body.error_description || body.msg || body.message || body.error)) || "";
    if (/invalid login/i.test(msg)) return "Wrong email or password.";
    if (/not confirmed/i.test(msg)) return "Please confirm your email first (check your inbox).";
    if (res.status === 429) return "Too many attempts. Wait a minute and try again.";
    return msg || `Server replied ${res.status}`;
  }

  async function authToken(grant, body) {
    let res;
    try {
      res = await fetch(`${base}/auth/v1/token?grant_type=${grant}`, {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error("Could not reach the server. Check your internet connection.");
    }
    const j = await readJson(res).catch(() => null);
    if (!res.ok) throw new Error(friendly(res, j));
    return {
      access_token: j.access_token,
      refresh_token: j.refresh_token,
      expires_at: Date.now() + (j.expires_in || 3600) * 1000,
      user: { id: j.user.id, email: j.user.email },
    };
  }

  async function signIn(email, password) {
    const s = await authToken("password", { email, password });
    await setSession(s);
    return s;
  }

  async function signOut() {
    const s = await getSession();
    if (s) {
      fetch(`${base}/auth/v1/logout`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${s.access_token}` } }).catch(() => {});
    }
    await setSession(null);
  }

  /** A valid session, refreshed if it is about to expire. Throws if signed out. */
  async function session() {
    let s = await getSession();
    if (!s) throw new Error("SIGNED_OUT");
    if (s.expires_at - 60_000 < Date.now()) {
      try {
        s = await authToken("refresh_token", { refresh_token: s.refresh_token });
        await setSession(s);
      } catch {
        await setSession(null);
        throw new Error("SIGNED_OUT");
      }
    }
    return s;
  }

  async function rest(path, opts = {}) {
    const s = await session();
    let res;
    try {
      res = await fetch(`${base}/rest/v1${path}`, {
        ...opts,
        headers: { apikey: key, Authorization: `Bearer ${s.access_token}`, "Content-Type": "application/json", ...(opts.headers || {}) },
      });
    } catch {
      throw new Error("Could not reach the server. Check your internet connection.");
    }
    const body = await readJson(res).catch(() => null);
    if (res.status === 401) {
      await setSession(null);
      throw new Error("SIGNED_OUT");
    }
    if (!res.ok) throw new Error(friendly(res, body));
    return body;
  }

  const listTemplates = () => rest("/templates?select=*&order=updated_at.desc");

  async function saveTemplate(t) {
    const s = await session();
    await rest("/templates?on_conflict=user_id,id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ ...t, user_id: s.user.id, updated_at: Date.now() }),
    });
  }

  const deleteTemplate = (id) => rest(`/templates?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });

  const bumpUses = (t) =>
    rest(`/templates?id=eq.${encodeURIComponent(t.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ uses: (t.uses || 0) + 1 }),
    });

  window.LD_API = { configured, getSession, signIn, signOut, listTemplates, saveTemplate, deleteTemplate, bumpUses };
})();
