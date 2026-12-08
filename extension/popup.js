const $ = (id) => document.getElementById(id);
const API = window.LD_API;
const CFG = window.LD_CONFIG || {};
const siteUrl = (CFG.siteUrl || "").replace(/\/$/, "");

let templates = [];

function status(msg, kind = "") {
  $("status").textContent = msg;
  $("status").className = "muted " + kind;
}

function show(view) {
  for (const v of ["viewSetup", "viewLogin", "viewMain"]) $(v).hidden = v !== view;
  $("signOutBtn").hidden = view !== "viewMain";
}

function openSite(path) {
  if (!siteUrl) return status("Set siteUrl in config.js to open the website.", "error");
  chrome.tabs.create({ url: siteUrl + path });
}

/** Turns "signed out" errors into the login screen; shows the rest. */
function handle(e) {
  if (e && e.message === "SIGNED_OUT") {
    show("viewLogin");
    status("Please sign in again.");
  } else {
    status(e?.message || "Something went wrong.", "error");
  }
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

/** Runs a function inside the current tab after loading the form helpers there. */
async function runInTab(fn, args = []) {
  const tab = await activeTab();
  if (!tab?.id || !/^https?:/.test(tab.url || "")) throw new Error("Open your Meesho listing form in this tab first.");
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["fieldmap.js", "formtools.js"] });
  const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: fn, args });
  return res.result;
}

// ---------- templates ----------

function fieldCount(t) {
  const site = Object.values(t.fields || {}).filter((v) => typeof v === "string" && v.trim()).length;
  return (t.captured || []).length || site;
}

function render() {
  const q = $("search").value.trim().toLowerCase();
  const list = templates.filter((t) => `${t.name} ${t.fields?.title || ""}`.toLowerCase().includes(q));
  $("empty").hidden = templates.length > 0;
  const ul = $("list");
  ul.innerHTML = "";
  for (const t of list) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="info"><span class="name"></span><span class="count"></span></span>
      <button class="fill">Fill</button><button class="del" title="Delete" aria-label="Delete">✕</button>`;
    li.querySelector(".name").textContent = t.name || "Untitled template";
    li.querySelector(".count").textContent = `${fieldCount(t)} fields · used ${t.uses || 0}×`;
    li.querySelector(".fill").onclick = () => fill(t);
    li.querySelector(".del").onclick = () => del(t);
    ul.appendChild(li);
  }
}

async function load() {
  const { templatesCache } = await chrome.storage.local.get("templatesCache");
  if (templatesCache) {
    templates = templatesCache;
    render();
  }
  try {
    templates = (await API.listTemplates()) || [];
    await chrome.storage.local.set({ templatesCache: templates });
    render();
  } catch (e) {
    handle(e);
  }
}

async function save() {
  const name = $("tplName").value.trim();
  if (!name) return status("Give the template a name.", "error");
  $("saveBtn").disabled = true;
  try {
    const captured = await runInTab(() => window.__listingdesk.capture());
    if (!captured?.length) return status("No filled-in fields found on this page.", "error");
    const tab = await activeTab();
    const t = {
      id: crypto.randomUUID(),
      name,
      uses: 0,
      fields: window.LD_FIELDMAP.deriveFields(captured),
      captured,
      source_url: tab.url,
    };
    await API.saveTemplate(t);
    $("tplName").value = "";
    status(`Saved "${name}" (${captured.length} fields) to your account.`, "ok");
    await load();
  } catch (e) {
    handle(e);
  } finally {
    $("saveBtn").disabled = false;
  }
}

async function fill(t) {
  try {
    const r = await runInTab((captured, website) => window.__listingdesk.fill(captured, website), [t.captured || [], t.fields || {}]);
    const missed = r.missed.length ? ` Not found: ${r.missed.slice(0, 4).join(", ")}${r.missed.length > 4 ? "…" : ""}` : "";
    status(`Filled ${r.filled} fields. Check the form before you submit.${missed}`, r.filled ? "ok" : "error");
    API.bumpUses(t).catch(() => {});
  } catch (e) {
    handle(e);
  }
}

async function del(t) {
  if (!confirm(`Delete "${t.name}" from your account?`)) return;
  try {
    await API.deleteTemplate(t.id);
    status(`Deleted "${t.name}".`);
    await load();
  } catch (e) {
    handle(e);
  }
}

// ---------- sign in / out ----------

async function showSignedIn(session) {
  $("who").textContent = `Signed in as ${session.user.email}`;
  show("viewMain");
  await load();
}

$("loginForm").onsubmit = async (e) => {
  e.preventDefault();
  $("loginBtn").disabled = true;
  status("Signing in…");
  try {
    const s = await API.signIn($("email").value.trim(), $("password").value);
    $("password").value = "";
    status("");
    await showSignedIn(s);
  } catch (err) {
    status(err.message, "error");
  } finally {
    $("loginBtn").disabled = false;
  }
};

$("signOutBtn").onclick = async () => {
  await API.signOut();
  templates = [];
  show("viewLogin");
  status("Signed out.");
};

$("saveBtn").onclick = save;
$("refreshBtn").onclick = () => load().then(() => status("Templates reloaded.", "ok"));
$("search").oninput = render;
$("signupLink").onclick = (e) => (e.preventDefault(), openSite("/signup/"));
$("dashLink").onclick = (e) => (e.preventDefault(), openSite("/dashboard/templates/"));
$("tplName").onkeydown = (e) => e.key === "Enter" && save();

(async () => {
  if (!API.configured()) return show("viewSetup");
  const s = await API.getSession();
  if (s) await showSignedIn(s);
  else show("viewLogin");
})();
