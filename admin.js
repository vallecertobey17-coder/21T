/* 21T admin: edit the site's content. Saves to the artifact's shared database (site/<section>). */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/* field: [key, label, type, required, options] */
const LISTS = {
  officers: { label: "Class officers", hint: "List only roles that actually exist in the section. Photos need the officer's okay.",
    fields: [["name", "Name", "text", 1], ["role", "Role", "text", 1], ["responsibilities", "Responsibilities", "textarea"], ["photo", "Photo (upload, or paste an https:// link)", "image"], ["photoAlt", "Photo description", "text"]] },
  schedule: { label: "Schedule", hint: "Copy from the official semester schedule. Don't put private meeting links here.",
    fields: [["day", "Day", "select", 1, DAYS], ["start", "Starts", "time", 1], ["end", "Ends", "time", 1], ["title", "Subject", "text", 1], ["code", "Course code", "text"], ["room", "Room", "text"], ["modality", "Mode", "select", 0, ["Onsite", "Online", "Hybrid"]], ["instructor", "Instructor (if okay to show)", "text"]] },
  tasks: { label: "Deadlines", hint: "Real due dates and instructions only. Exams show as boss battles on the site.",
    fields: [["title", "Title", "text", 1], ["subject", "Subject", "text", 1], ["type", "Type", "select", 1, ["Assignment", "Quiz", "Activity", "Group project", "Exam", "Practical exam"]], ["due", "Due", "datetime", 1], ["details", "Instructions", "textarea"], ["link", "Approved link (https://…)", "url"]] },
  announcements: { label: "Announcements", hint: "Verified notices only, with a date and a source. Use Important or Critical only when it's justified.",
    fields: [["title", "Title", "text", 1], ["date", "Date", "date", 1], ["category", "Category", "text"], ["source", "Source", "text", 1], ["body", "Message", "textarea", 1], ["priority", "Priority", "select", 0, ["", "important", "critical"]], ["pinned", "Pin to the top", "checkbox"], ["actionLabel", "Button label", "text"], ["actionUrl", "Button link (https://…)", "url"]] },
  events: { label: "Events", hint: "Public details only. Keep private invites and meeting links in the class chat.",
    fields: [["title", "Title", "text", 1], ["date", "Starts", "datetime", 1], ["place", "Place", "text"], ["category", "Category", "text"], ["details", "Details", "textarea"]] },
  achievements: { label: "Achievements", hint: "Milestones the whole class reached together.",
    fields: [["title", "Title", "text", 1], ["detail", "Description", "text"], ["date", "When (e.g. Year 1 · Sem 2)", "text"], ["tier", "Badge", "select", 0, ["gold", "class", "special", "cleared"]], ["unlocked", "Unlocked", "checkbox"]] },
  recognitions: { label: "Academic recognitions", hint: "Add a student only with their permission. The consent box must be ticked before it saves.",
    fields: [["name", "Student's name", "text", 1], ["title", "Recognition", "text", 1], ["category", "Category", "select", 1, ["Dean's List", "Award", "Scholarship", "Competition", "Certification"]], ["term", "Term or date", "text", 1], ["details", "Details", "text"], ["consent", "The student agreed to be listed", "checkbox", 1]] },
  memories: { label: "Memories", hint: "Consented photos only. Upload a photo (or paste a link) and describe it for screen readers.",
    fields: [["title", "Title", "text", 1], ["event", "Event or category", "text"], ["term", "Semester", "text"], ["image", "Photo (upload, or paste an https:// link)", "image"], ["alt", "Photo description", "text"], ["caption", "Caption", "textarea"]] }
};
const CONFIG_FIELDS = [["topTitle", "Homepage top title (default: 21T Class Arcade · Enter the next level)", "text"], ["marquee1", "Arcade marquee, line 1 (default: Different players.)", "text"], ["marquee2", "Arcade marquee, line 2 (default: One party.)", "text"],
  ["program", "Program", "text"], ["university", "University", "text"], ["yearLevel", "Year level", "text"], ["academicYear", "Academic year", "text"], ["semester", "Semester", "text"],
  ["intro", "About text (optional; replaces the default intro)", "textarea"], ["channel", "Class contact channel", "text"], ["channelUrl", "Contact link (https://…)", "url"], ["corrections", "Who handles corrections or opt-outs", "text"], ["isOfficial", "The university authorized this site", "checkbox"]];
const SOCIAL_FIELDS = [["label", "Label", "text", 1], ["url", "Link (https://…)", "url", 1]];
const TABS = [["config", "Section info"], ...Object.entries(LISTS).map(([k, v]) => [k, v.label]), ["export", "Export data.js"]];

const cfg = window.CLASS_CONFIG || {}, base = window.CLASS_DATA || {};
const state = { config: { ...(cfg.section || {}), ...(cfg.contact || {}), isOfficial: !!cfg.isOfficial, socials: [...(cfg.socials || [])] } };
Object.keys(LISTS).forEach(k => state[k] = JSON.parse(JSON.stringify(base[k] || [])));
const dirty = {}; let tab = "config", db = null, assets = null, canWrite = null, saving = false;
/* GitHub mode (site hosted on GitHub Pages): login = GitHub account + access token; saves commit data.js */
const GH = cfg.github || null; let mode = "none", gh = null;
const tokStore = { get() { try { return sessionStorage.getItem("21t-gh") || localStorage.getItem("21t-gh"); } catch (e) { return null; } },
  set(t, keep) { try { sessionStorage.setItem("21t-gh", t); if (keep) localStorage.setItem("21t-gh", t); } catch (e) {} }, clear() { try { ["21t-gh", "21t-gh-user"].forEach(k => { sessionStorage.removeItem(k); localStorage.removeItem(k); }); } catch (e) {} } };
async function ghApi(path, opts = {}) {
  const r = await fetch(`https://api.github.com${path}`, { ...opts, headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${gh.token}`, ...(opts.headers || {}) } });
  if (!r.ok) { const e = new Error("GitHub " + r.status); e.status = r.status; throw e; } return r.status === 204 ? null : r.json(); }
const b64 = s => btoa(unescape(encodeURIComponent(s)));
async function ghPut(path, contentB64, message) {
  let sha; try { sha = (await ghApi(`/repos/${GH.owner}/${GH.repo}/contents/${path}?ref=${GH.branch}`)).sha; } catch (e) { if (e.status !== 404) throw e; }
  return ghApi(`/repos/${GH.owner}/${GH.repo}/contents/${path}`, { method: "PUT", body: JSON.stringify({ message, content: contentB64, branch: GH.branch, ...(sha ? { sha } : {}) }) }); }
async function ghLogin(token, keep) {
  gh = { token }; const repo = await ghApi(`/repos/${GH.owner}/${GH.repo}`); const me = await ghApi("/user");
  if (!repo.permissions || !repo.permissions.push) { gh = null; throw Object.assign(new Error("no push"), { status: 403 }); }
  gh.login = me.login; tokStore.set(token, keep); canWrite = true; assets = { upload: ghUpload };
  status("Logged in. Saves publish to GitHub; the live site updates in about a minute.", "ok"); render(); }
async function ghUpload(file) {
  const safe = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(-60); const path = `img/uploads/${Date.now()}-${safe}`;
  const buf = new Uint8Array(await file.arrayBuffer()); let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  await ghPut(path, btoa(bin), `Upload photo ${safe} via admin panel`); return { url: path }; }
/* Password vault: the GitHub token is encrypted (AES-256-GCM, PBKDF2-SHA256 600k) per admin account and stored in admin-vault.json */
const enc = new TextEncoder(), dec = new TextDecoder();
const toB64 = u8 => btoa(String.fromCharCode(...u8)), fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let vault = null;
async function deriveKey(user, pass, salt, iter) { const base = await crypto.subtle.importKey("raw", enc.encode(user.trim().toLowerCase() + "\u0000" + pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
async function seal(token, user, pass) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000;
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(user, pass, salt, iter), enc.encode(token)));
  return { user: user.trim(), salt: toB64(salt), iv: toB64(iv), ct: toB64(ct), iter, added: new Date().toISOString().slice(0, 10) }; }
async function unseal(acc, user, pass) { const key = await deriveKey(user, pass, fromB64(acc.salt), acc.iter || 600000);
  return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(acc.iv) }, key, fromB64(acc.ct))); }
async function loadVault() { try { const r = await fetch("admin-vault.json?t=" + Date.now(), { cache: "no-store" }); vault = r.ok ? await r.json() : null; } catch (e) { vault = null; }
  if (!vault || !Array.isArray(vault.accounts)) vault = { v: 1, accounts: [] }; }
async function saveVault(message) { await ghPut("admin-vault.json", b64(JSON.stringify(vault, null, 2) + "\n"), message); }
const strong = p => p.length >= 12 && /[a-z]/i.test(p) && /\d/.test(p);
function loginView(forceSetup) {
  $("#side").innerHTML = ""; const setup = forceSetup || !vault || !vault.accounts.length;
  $("#ed").innerHTML = setup ? `<h1>Set up admin login</h1>
    <p class="hint">One-time setup. Paste a GitHub access token for <b>${esc(GH.owner)}/${esc(GH.repo)}</b> (Contents: read and write), then choose the username and password you'll log in with from now on. The token is encrypted with your password before it's saved; nobody can use it without the password.</p>
    <form class="card item" id="setupForm" style="max-width:560px"><div class="grid">
      <div class="fld wide"><label class="lbl" for="suTok">GitHub access token</label><input class="field" id="suTok" type="password" autocomplete="off" required></div>
      <div class="fld"><label class="lbl" for="suUser">Choose a username</label><input class="field" id="suUser" autocomplete="username" required></div>
      <div class="fld"><label class="lbl" for="suPass">Choose a password</label><input class="field" id="suPass" type="password" autocomplete="new-password" required></div>
      <div class="fld wide"><label class="lbl" for="suPass2">Repeat password</label><input class="field" id="suPass2" type="password" autocomplete="new-password" required></div></div>
      <p class="hint" style="margin:8px 0 0">Use at least 12 characters with letters and numbers.</p>
      <p class="msg err" id="suErr" style="min-height:1.4em;margin:6px 0"></p>
      <div class="foot" style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary sm" type="submit">Create admin account</button>${vault && vault.accounts.length ? '<button class="btn ghost sm" type="button" data-tologin>Back to login</button>' : ""}</div></form>`
  : `<h1>Admin login</h1><p class="hint">Log in with your 21T admin username and password.</p>
    <form class="card item" id="loginForm" style="max-width:460px"><div class="grid">
      <div class="fld wide"><label class="lbl" for="lgUser">Username</label><input class="field" id="lgUser" autocomplete="username" required></div>
      <div class="fld wide"><label class="lbl" for="lgPass">Password</label><input class="field" id="lgPass" type="password" autocomplete="current-password" required></div>
      <label class="fld chk wide"><input type="checkbox" id="lgKeep"> Keep me signed in on this device</label></div>
      <p class="msg err" id="lgErr" style="min-height:1.4em;margin:6px 0"></p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><button class="btn primary sm" type="submit">Log in</button><button class="btn ghost sm" type="button" data-tosetup>First-time setup</button></div></form>`;
  const sf = $("#setupForm"), lf = $("#loginForm");
  if (sf) sf.addEventListener("submit", async e => { e.preventDefault(); const t = $("#suTok").value.trim(), u = $("#suUser").value.trim(), p = $("#suPass").value, p2 = $("#suPass2").value, er = $("#suErr");
    if (!t || !u || !p) { er.textContent = "Fill in every field."; return; } if (p !== p2) { er.textContent = "The passwords don't match."; return; }
    if (!strong(p)) { er.textContent = "Use at least 12 characters, with letters and numbers."; return; }
    if (vault.accounts.some(a => a.user.toLowerCase() === u.toLowerCase())) { er.textContent = "That username already exists. Pick another."; return; }
    er.textContent = "Checking the token with GitHub…";
    try { await ghLogin(t, false); er.textContent = "Encrypting and saving your account…"; vault.accounts.push(await seal(t, u, p)); await saveVault(`Add admin account ${u}`);
      gh.user = u; try { sessionStorage.setItem("21t-gh-user", u); } catch (_) {} status(`Admin account "${u}" created. From now on, log in with your username and password.`, "ok"); render(); }
    catch (err) { gh = null; er.textContent = err.status === 401 ? "That token isn't valid." : err.status === 403 || err.status === 404 ? "That token can't edit the 21T repo. Check its repository access and Contents permission." : "Couldn't reach GitHub. Check your connection."; } });
  if (lf) lf.addEventListener("submit", async e => { e.preventDefault(); const u = $("#lgUser").value.trim(), p = $("#lgPass").value, er = $("#lgErr");
    const acc = vault.accounts.find(a => a.user.toLowerCase() === u.toLowerCase()); er.textContent = "Checking…";
    let tok = null; if (acc) { try { tok = await unseal(acc, u, p); } catch (_) { tok = null; } }
    if (!tok) { await new Promise(r => setTimeout(r, 900)); er.textContent = "Wrong username or password."; return; }
    try { await ghLogin(tok, $("#lgKeep").checked); gh.user = acc.user; try { sessionStorage.setItem("21t-gh-user", acc.user); if ($("#lgKeep").checked) localStorage.setItem("21t-gh-user", acc.user); } catch (_) {} status(`Logged in as ${acc.user}.`, "ok"); render(); }
    catch (err) { er.textContent = err.status === 401 ? "The saved GitHub token has expired. Use First-time setup with a new token." : "Couldn't reach GitHub. Check your connection."; } }); }
const okImg = u => /^https:\/\//i.test(u || "") || /^\/_blob\//.test(u || "") || /^img\/uploads\/[\w.-]+$/.test(u || "");

function status(text, kind) { const s = $("#status"); s.textContent = text; s.className = "status " + (kind || ""); }
function side() { const tabs = mode === "github" ? [...TABS, ["accounts", "Admin accounts"]] : TABS; $("#side").innerHTML = tabs.map(([k, l]) => `<button data-tab="${k}" aria-current="${tab === k}"><span>${esc(l)}</span>${dirty[k] ? '<i class="dirty" title="Unsaved changes"></i>' : ""}</button>`).join(""); }

function input(f, val, id) {
  const [key, label, type, req, opts] = f, r = req ? ' <i title="Required">*</i>' : "", a = `id="${id}" data-k="${key}"`;
  if (type === "checkbox") return `<label class="fld chk wide"><input type="checkbox" ${a} ${val ? "checked" : ""}>${esc(label)}${r}</label>`;
  let el;
  if (type === "textarea") el = `<textarea class="field" ${a} rows="3">${esc(val)}</textarea>`;
  else if (type === "select") el = `<select class="field" ${a}>${opts.map(o => `<option value="${esc(o)}" ${String(val ?? "") === o ? "selected" : ""}>${esc(o || "Normal")}</option>`).join("")}</select>`;
  else if (type === "image") el = `<div class="upl">${okImg(val) ? `<img class="thumb" src="${esc(val)}" alt="">` : ""}<input class="field" ${a} type="text" value="${esc(val)}" placeholder="https://… or upload">
      <label class="mini" ${assets ? "" : "hidden"}>Upload<input type="file" accept="image/*" class="sr" data-up="${id}"></label></div>`;
  else el = `<input class="field" ${a} type="${{ datetime: "datetime-local", url: "url", date: "date", time: "time" }[type] || "text"}" value="${esc(val)}">`;
  return `<div class="fld ${type === "textarea" ? "wide" : ""}"><label class="lbl" for="${id}">${esc(label)}${r}</label>${el}</div>`;
}
function itemCard(list, fields, i, n, key) {
  const it = list[i], title = it.title || it.name || it.label || `Item ${i + 1}`;
  return `<article class="card item" data-i="${i}"><div class="item-head"><b>${esc(title)}</b>
    <button class="mini" data-mv="-1" ${i === 0 ? "disabled" : ""} aria-label="Move up">↑</button><button class="mini" data-mv="1" ${i === n - 1 ? "disabled" : ""} aria-label="Move down">↓</button>
    <button class="mini del" data-del aria-label="Remove this item">Remove</button></div>
    <div class="grid">${fields.map(f => input(f, it[f[0]], `${key}-${i}-${f[0]}`)).join("")}</div></article>`;
}
function bar() { return `<div class="bar">${mode === "github" && gh ? `<button class="btn ghost sm" data-signout>Log out ${esc(gh.user || gh.login || "")}</button>` : ""}<span class="msg" id="msg">${dirty[tab] ? "Unsaved changes" : "All changes saved"}</span>
  <button class="btn ghost sm" data-discard ${dirty[tab] ? "" : "disabled"}>Discard</button><button class="btn primary sm" data-save ${canWrite === false ? "disabled" : ""}>Save changes</button></div>`; }

function render() {
  if (mode === "github" && !gh) { loginView(); return; }
  side(); const ed = $("#ed");
  if (tab === "accounts") {
    ed.innerHTML = `<h1>Admin accounts</h1><p class="hint">Everyone here can edit the site. Each person logs in with their own username and password. Remove someone to revoke their login. If they may have copied anything, also delete and replace the GitHub token.</p>
      <div class="items">${vault.accounts.map((ac, i) => `<article class="card item"><div class="item-head"><b>${esc(ac.user)}</b><span class="lbl">added ${esc(ac.added || "")}</span>
        <button class="mini del" data-rmacc="${i}" ${vault.accounts.length < 2 ? "disabled" : ""}>Remove</button></div></article>`).join("")}</div>
      <form class="card item" id="addAcc" style="margin-top:18px"><h2 class="lbl" style="font-size:13px;margin:0 0 10px">Add an admin (for example a class officer)</h2><div class="grid">
        <div class="fld"><label class="lbl" for="aaUser">Username</label><input class="field" id="aaUser" autocomplete="off" required></div>
        <div class="fld"><label class="lbl" for="aaPass">Password (they choose it)</label><input class="field" id="aaPass" type="password" autocomplete="new-password" required></div></div>
        <p class="msg" id="aaMsg" style="min-height:1.4em;margin:8px 0"></p><button class="btn primary sm" type="submit">Add admin</button></form>
      <form class="card item" id="chgPass" style="margin-top:18px"><h2 class="lbl" style="font-size:13px;margin:0 0 10px">Change my password (${esc(gh.user || "")})</h2><div class="grid">
        <div class="fld"><label class="lbl" for="cpNew">New password</label><input class="field" id="cpNew" type="password" autocomplete="new-password" required></div>
        <div class="fld"><label class="lbl" for="cpNew2">Repeat new password</label><input class="field" id="cpNew2" type="password" autocomplete="new-password" required></div></div>
        <p class="msg" id="cpMsg" style="min-height:1.4em;margin:8px 0"></p><button class="btn ghost sm" type="submit">Change password</button></form>`;
    $("#addAcc").addEventListener("submit", async e => { e.preventDefault(); const u = $("#aaUser").value.trim(), p = $("#aaPass").value, m = $("#aaMsg");
      if (!u || !strong(p)) { m.textContent = "Enter a username and a password of 12+ characters with letters and numbers."; m.className = "msg err"; return; }
      if (vault.accounts.some(x => x.user.toLowerCase() === u.toLowerCase())) { m.textContent = "That username already exists."; m.className = "msg err"; return; }
      m.textContent = "Saving…"; m.className = "msg"; try { vault.accounts.push(await seal(gh.token, u, p)); await saveVault(`Add admin account ${u}`); render(); status(`Added admin "${u}". It works on the live site within about a minute.`, "ok"); }
      catch (err) { vault.accounts = vault.accounts.filter(x => x.user !== u); m.textContent = "Couldn't save to GitHub. Try again."; m.className = "msg err"; } });
    $("#chgPass").addEventListener("submit", async e => { e.preventDefault(); const p = $("#cpNew").value, p2 = $("#cpNew2").value, m = $("#cpMsg");
      if (p !== p2) { m.textContent = "The passwords don't match."; m.className = "msg err"; return; } if (!strong(p)) { m.textContent = "Use 12+ characters with letters and numbers."; m.className = "msg err"; return; }
      const i = vault.accounts.findIndex(x => x.user.toLowerCase() === String(gh.user || "").toLowerCase()); if (i < 0) { m.textContent = "Log in with your username first."; m.className = "msg err"; return; }
      m.textContent = "Saving…"; m.className = "msg"; try { vault.accounts[i] = await seal(gh.token, vault.accounts[i].user, p); await saveVault(`Change password for ${vault.accounts[i].user}`); m.textContent = "Password changed."; m.className = "msg good"; }
      catch (err) { m.textContent = "Couldn't save to GitHub. Try again."; m.className = "msg err"; } });
    return;
  }
  if (tab === "export") {
    ed.innerHTML = `<h1>Export data.js</h1><p class="hint">A copy of everything below as a data.js file, for hosting the site somewhere else (like GitHub Pages) or keeping a backup. It includes unsaved edits.</p>
      <pre class="export" id="exp"></pre><div class="bar"><span class="msg" id="msg"></span><button class="btn primary sm" data-copy>Copy data.js</button></div>`;
    $("#exp").textContent = exportText(); return;
  }
  if (tab === "config") {
    const c = state.config;
    ed.innerHTML = `<h1>Section info</h1><p class="hint">Shown in the cover, About and footer. Leave anything blank that isn't confirmed yet.</p>
      <div class="card item" data-cfg><div class="grid">${CONFIG_FIELDS.map(f => input(f, c[f[0]], "cfg-" + f[0])).join("")}</div></div>
      <h2 class="lbl" style="margin:24px 0 10px;font-size:13px">Class pages and social links</h2>
      <div class="items" data-list="socials">${c.socials.map((s, i) => itemCard(c.socials, SOCIAL_FIELDS, i, c.socials.length, "soc")).join("") || '<p class="card none">No links yet.</p>'}</div>
      <p><button class="btn ghost sm" data-add="socials">Add a link</button></p>${bar()}`;
    return;
  }
  const L = LISTS[tab], list = state[tab];
  ed.innerHTML = `<h1>${esc(L.label)}</h1><p class="hint">${esc(L.hint)}</p>
    <p><button class="btn primary sm" data-add="${tab}">Add ${esc(L.label.toLowerCase().replace(/s$/, ""))}</button></p>
    <div class="items" data-list="${tab}">${list.map((_, i) => itemCard(list, L.fields, i, list.length, tab)).join("") || '<p class="card none">Nothing here yet. Use the button above to add the first one.</p>'}</div>${bar()}`;
}

function listOf(name) { return name === "socials" ? state.config.socials : state[name]; }
function fieldsOf(name) { return name === "socials" ? SOCIAL_FIELDS : LISTS[name].fields; }
function markDirty() { if (!dirty[tab]) { dirty[tab] = true; side(); } const m = $("#msg"); if (m) { m.textContent = "Unsaved changes"; m.className = "msg"; } const d = $("[data-discard]"); if (d) d.disabled = false; }

document.addEventListener("input", e => {
  const el = e.target; if (!el.dataset || !el.dataset.k) return;
  const v = el.type === "checkbox" ? el.checked : el.value; el.removeAttribute("aria-invalid");
  if (el.closest("[data-cfg]")) state.config[el.dataset.k] = v;
  else { const card = el.closest(".item"), lst = el.closest("[data-list]").dataset.list; listOf(lst)[+card.dataset.i][el.dataset.k] = v;
    if (["title", "name", "label"].includes(el.dataset.k)) card.querySelector(".item-head b").textContent = v || `Item ${+card.dataset.i + 1}`; }
  markDirty();
});
document.addEventListener("change", async e => {
  if (e.target.dataset && e.target.dataset.up) { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    if (!assets) { msg("Uploads need editor access. Paste an https:// link instead.", "err"); return; }
    if (f.size > 20 * 1024 * 1024) { msg("That photo is over 20 MB. Please pick a smaller one.", "err"); return; }
    const field = document.getElementById(e.target.dataset.up); msg("Uploading photo…");
    try { const r = await assets.upload(f); field.value = r.url || ("/_blob/" + r.id); field.dispatchEvent(new Event("input", { bubbles: true })); msg("Photo uploaded. Press Save changes to publish it.", "good"); render(); }
    catch (err) { msg("Upload failed. Try a smaller image, or paste a link.", "err"); }
    return; } if (e.target.dataset && e.target.dataset.k && (e.target.type === "checkbox" || e.target.tagName === "SELECT")) e.target.dispatchEvent(new Event("input", { bubbles: true })); });
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; render(); $("#ed h1").scrollIntoView({ block: "nearest" }); return; }
  if (t.dataset.add) { const lst = listOf(t.dataset.add), it = {}; fieldsOf(t.dataset.add).forEach(([k, , ty, , o]) => it[k] = ty === "checkbox" ? false : ty === "select" ? o[0] : "");
    lst.push(it); markDirty(); render(); const cards = $$(`[data-list="${t.dataset.add}"] .item`); const last = cards[cards.length - 1]; if (last) { last.scrollIntoView({ block: "center" }); const f = last.querySelector(".field"); if (f) f.focus(); } return; }
  const card = t.closest(".item"), lstName = t.closest("[data-list]") && t.closest("[data-list]").dataset.list;
  if (t.dataset.mv && card) { const lst = listOf(lstName), i = +card.dataset.i, j = i + +t.dataset.mv; [lst[i], lst[j]] = [lst[j], lst[i]]; markDirty(); render(); return; }
  if (t.hasAttribute("data-del") && card) { listOf(lstName).splice(+card.dataset.i, 1); markDirty(); render(); return; }
  if (t.hasAttribute("data-discard")) { await reload(tab); return; }
  if (t.hasAttribute("data-save")) { await save(); return; }
  if (t.dataset.rmacc != null) { const i = +t.dataset.rmacc, u = vault.accounts[i].user; if (vault.accounts.length < 2) return;
    vault.accounts.splice(i, 1); try { await saveVault(`Remove admin account ${u}`); status(`Removed "${u}".`, "ok"); } catch (e) { status("Couldn't save to GitHub. Try again.", "bad"); await loadVault(); } render(); return; }
  if (t.hasAttribute("data-tosetup")) { loginView(true); return; }
  if (t.hasAttribute("data-tologin")) { loginView(false); return; }
  if (t.hasAttribute("data-signout")) { tokStore.clear(); gh = null; canWrite = null; assets = null; status("Signed out.", "warn"); render(); return; }
  if (t.hasAttribute("data-copy")) { try { await navigator.clipboard.writeText($("#exp").textContent); msg("Copied. Paste it over data.js.", "good"); } catch (_) { const r = document.createRange(); r.selectNodeContents($("#exp")); getSelection().removeAllRanges(); getSelection().addRange(r); msg("Selected. Press Ctrl+C (or Cmd+C) to copy.", ""); } }
});
function msg(t, k) { const m = $("#msg"); if (m) { m.textContent = t; m.className = "msg " + (k || ""); } }

function validate() {
  const bad = []; const check = (lst, fields, prefix) => lst.forEach((it, i) => fields.forEach(([k, l, ty, req]) => {
    const v = it[k]; let ok = true;
    if (req && (ty === "checkbox" ? !v : !String(v ?? "").trim())) ok = false;
    if (ty === "url" && v && !/^https:\/\//i.test(v)) ok = false;
    if (ty === "image" && v && !okImg(v)) ok = false;
    if (ty === "time" && it.start && it.end && k === "end" && it.end <= it.start) ok = false;
    if (!ok) bad.push(`${prefix}-${i}-${k}`); }));
  if (tab === "config") { if (state.config.channelUrl && !/^https:\/\//i.test(state.config.channelUrl)) bad.push("cfg-channelUrl"); check(state.config.socials, SOCIAL_FIELDS, "soc"); }
  else check(state[tab], LISTS[tab].fields, tab);
  $$("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid")); bad.forEach(id => { const el = document.getElementById(id); if (el) el.setAttribute("aria-invalid", "true"); });
  if (bad.length) { const first = document.getElementById(bad[0]); if (first) { first.scrollIntoView({ block: "center" }); first.focus(); } }
  return bad.length;
}
async function save() {
  if (saving) return; if (!db && mode !== "github") { msg("Not connected to the class database, so this can't be saved here. Use Export data.js instead.", "err"); return; }
  const n = validate(); if (n) { msg(`${n} field${n > 1 ? "s need" : " needs"} attention: required info, an https:// link, an end time after the start, or the consent box.`, "err"); return; }
  saving = true; msg("Saving…");
  if (mode === "github") {
    try { await ghPut("data.js", b64(exportText()), `Update ${tab} via admin panel`); dirty[tab] = false; side(); msg("Saved to GitHub. The site updates in about a minute.", "good"); $("[data-discard]").disabled = true; }
    catch (err) { msg(err.status === 401 ? "Your sign-in expired. Reload and sign in again." : err.status === 409 ? "Someone saved at the same time. Reload, then save again." : "Couldn't save to GitHub. Check your connection and try again.", "err"); }
    finally { saving = false; } return;
  }
  try {
    const body = tab === "config" ? { ...state.config } : { items: state[tab] };
    body.updatedAt = new Date().toISOString();
    await db.doc("site/" + tab).set(JSON.parse(JSON.stringify(body)));
    dirty[tab] = false; side(); msg("Saved. The site shows it now.", "good"); $("[data-discard]").disabled = true;
  } catch (err) {
    const c = err && err.code;
    if (c === "invalid_argument") { canWrite = false; msg("Only the site owner and editors can save. Ask the owner to add you as an editor.", "err"); status("Read-only: you can look around, but only the owner and editors can save.", "warn"); }
    else if (c === "quota_exceeded") msg("The database is full. Remove some old items, then save again.", "err");
    else msg("Couldn't save right now. Check your connection and try again.", "err");
  } finally { saving = false; }
}
function apply(id, v) {
  if (!v) return;
  if (id === "config") { const { updatedAt, ...rest } = v; state.config = { ...state.config, ...rest, socials: Array.isArray(v.socials) ? JSON.parse(JSON.stringify(v.socials)) : state.config.socials }; }
  else if (LISTS[id] && Array.isArray(v.items)) state[id] = JSON.parse(JSON.stringify(v.items));
}
async function reload(k) { if (db) { try { const s = await db.doc("site/" + k).get(); if (s.exists) apply(k, s.data()); } catch (_) {} } dirty[k] = false; render(); }

function exportText() {
  const c = state.config, sec = { name: "21T" }; ["program", "university", "yearLevel", "academicYear", "semester", "intro", "topTitle", "marquee1", "marquee2"].forEach(k => sec[k] = c[k] || "");
  const conf = { timezone: cfg.timezone || "Asia/Manila", section: sec, contact: { channel: c.channel || "", channelUrl: c.channelUrl || "", corrections: c.corrections || "" }, socials: c.socials || [], isOfficial: !!c.isOfficial, github: GH || undefined };
  const data = {}; Object.keys(LISTS).forEach(k => data[k] = state[k]);
  const j = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");
  return `/* 21T class data, exported from the admin page on ${new Date().toLocaleString()} */\nwindow.CLASS_CONFIG = ${j(conf)};\n\nwindow.CLASS_DATA = ${j(data)};\n\nwindow.SAMPLE_DATA = window.SAMPLE_DATA || null;\n`;
}

addEventListener("beforeunload", e => { if (Object.values(dirty).some(Boolean)) { e.preventDefault(); e.returnValue = ""; } });
render();

(async () => {
  const use = window.claude && typeof window.claude.use === "function" ? window.claude.use : null;
  if (!use) {
    if (GH) { mode = "github"; await loadVault(); const t = tokStore.get(); status("Log in to edit. Saves go straight to the 21T GitHub repo.", "warn");
      if (t) { try { await ghLogin(t, true); try { gh.user = sessionStorage.getItem("21t-gh-user") || localStorage.getItem("21t-gh-user") || ""; } catch (_) {} render(); return; } catch (e) { tokStore.clear(); } } render(); return; }
    status("This page isn't connected to the class database here. You can still edit and use Export data.js.", "warn"); return; }
  mode = "claude";
  db = await use("db");
  if (!db) { status("Not connected: sign in to Claude to load and save the class content. Export data.js still works.", "warn"); return; }
  try { assets = await use("assets"); } catch (_) { assets = null; }
  const user = await use("user");
  try { canWrite = user ? await user.can("data.write") : null; } catch (_) { canWrite = null; }
  status(canWrite === false ? "Read-only: only the site owner and editors can save changes." : "Connected. Saved changes show on the site for everyone right away.", canWrite === false ? "warn" : "ok");
  const timer = setTimeout(() => status("Still loading the saved content… you can keep editing; anything already saved will appear when it arrives.", "warn"), 10000);
  db.collection("site").onSnapshot(snap => {
    if (!snap.metadata.fromCache) clearTimeout(timer);
    snap.docs.forEach(d => { if (!dirty[d.id]) apply(d.id, d.data()); });
    if (!$("#ed :focus")) render();
  }, () => { clearTimeout(timer); status("Couldn't reach the class database. Edits can still be exported.", "bad"); });
})();
}
