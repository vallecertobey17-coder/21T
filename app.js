/* 21T one-page site. Content comes from data.js (CLASS_CONFIG, CLASS_DATA, SAMPLE_DATA). */
{
const CFG = window.CLASS_CONFIG || {}; const TZ = CFG.timezone || "Asia/Manila"; const SEC = CFG.section || {};
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
if (location.hash === "#sample") { try { sessionStorage.setItem("21t-preview", "1"); } catch (e) {} }
let mode = (() => { try { return sessionStorage.getItem("21t-preview") === "1" ? "sample" : "real"; } catch (e) { return "real"; } })();
const D = () => (mode === "sample" ? window.SAMPLE_DATA : window.CLASS_DATA) || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => (/^https?:\/\//i.test(u || "") || /^\/_blob\//.test(u || "") || /^img\/uploads\/[\w.-]+$/.test(u || "") ? u : "");
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG = "img/";
const sampleTag = () => (mode === "sample" ? '<span class="sample">Sample</span>' : "");
const empty = (title, key, extra) => `<div class="card empty reveal in"><img src="${IMG}star-drip.webp" alt=""><div><b>${esc(title)}</b>
  <span>${mode === "real" ? `Nothing added yet. Maintainers: fill <code>${esc(key)}</code> in <code>data.js</code>.` : "No sample entries match."}${extra ? " " + esc(extra) : ""}</span></div></div>`;
const initials = n => esc(String(n || "?").replace(/^Classmate\s+/, "").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase());
const face = p => `<div class="avatar"><div class="face">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.photoAlt || p.name)}">` : initials(p.name)}</div></div>`;

/* ── Time in the class timezone ─────────────────────────────────────── */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const now = () => new Date(new Date().toLocaleString("en-US", { timeZone: TZ }));
const parse = s => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; };
const hasTime = s => /T\d{2}:\d{2}/.test(s || "");
const t12 = hm => { const [h, m] = hm.split(":").map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const fmt = s => { const d = parse(s); if (!d) return esc(s || ""); const b = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); return hasTime(s) ? `${b} · ${t12(`${d.getHours()}:${d.getMinutes()}`)}` : b; };
const dayDiff = s => { const d = parse(s); if (!d) return null; const a = now(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); };
const rel = s => { const n = dayDiff(s); return n == null ? "" : n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? `in ${n} days` : `${-n} days ago`; };
const isPast = s => { const d = parse(s); if (!d) return false; if (!hasTime(s)) d.setHours(23, 59); return d < now(); };
const mins = hm => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };

/* ── About ──────────────────────────────────────────────────────────── */
function about() {
  if (SEC.intro) { $("#intro").innerHTML = String(SEC.intro).split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join(""); } else
  $("#intro").innerHTML = `<p>We are <b>21T</b>: classmates levelling up through college together. Different players with different strengths, one party moving forward, semester after semester.</p>
    <p>This is our corner of the internet: the class board for what's due, the officers keeping us on track, and the memories and wins we collect along the way.</p>
    ${[SEC.program, SEC.university].filter(Boolean).length ? `<p>${esc([SEC.yearLevel, SEC.program, SEC.university].filter(Boolean).join(" · "))}</p>` : `<p style="color:var(--muted);font-size:14px">Program, university and year level will show here once they're added.</p>`}`;
  const d = D();
  const stat = (v, l) => `<div class="card stat reveal"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
  $("#stats").innerHTML = stat(SEC.yearLevel ? SEC.yearLevel.replace(/\D+/g, "") || SEC.yearLevel : "–", "Year level") + stat((d.officers || []).length || "–", "Class officers") +
    stat((d.achievements || []).filter(a => a.unlocked).length || "–", "Levels cleared") + stat("1", "Section, one party");
  const v = [["flame-3", "Unity", "Different strengths, one party. Nobody gets left behind."], ["slash-yellow", "Grind", "Every deadline is a quest. We clear them together."], ["star-gold", "Level up", "Every semester is a new level. Same party, stronger."]];
  $("#values").innerHTML = v.map(([i, t, p]) => `<div class="card value reveal"><img class="${i.startsWith("star") ? "" : "fx"}" src="${IMG}${i}.webp" alt=""><div><h3>${t}</h3><p>${p}</p></div></div>`).join("");
}

/* ── Officers & classmates ──────────────────────────────────────────── */
const por = p => `<div class="por">${safeUrl(p.photo) ? `<img class="ph" src="${esc(p.photo)}" alt="${esc(p.photoAlt || p.name)}">` : `<span class="ini" aria-hidden="true">${initials(p.name)}</span>`}`;
function officers() {
  const o = D().officers || [];
  $("#officerList").innerHTML = o.length ? `<div class="officers">${o.map((p, i) => `<button class="card off reveal" data-off="${i}">${por(p)}<img class="fx fl" src="${IMG}flame-${(i % 5) + 1}.webp" alt=""></div>
    <div class="txt"><span class="pill y">${esc(p.role)}</span><h3>${esc(p.name)}</h3><small>View profile ›</small></div></button>`).join("")}</div>${mode === "sample" ? '<p class="note">Sample roles only. List the roles that actually exist in the section.</p>' : ""}`
    : empty("Officers not added yet.", "officers", "List only roles that actually exist.");
}
function officerModal(i) { const o = D().officers || []; i = (i + o.length) % o.length; const p = o[i];
  openModal(`${por(p)}</div><button class="close" data-close aria-label="Close">×</button><span class="pill y">${esc(p.role)}</span><h3 id="dlgTitle">${esc(p.name)}</h3>
  <p>${esc(p.responsibilities || "Responsibilities not added yet.")}</p>
  <div class="navs"><button data-off="${i - 1}">‹ Previous</button><span class="pill">${i + 1} / ${o.length}</span><button data-off="${i + 1}">Next ›</button></div>`); }

/* ── Class board ────────────────────────────────────────────────────── */
let tab = "sched", sDay = null;
function nextClass() { const sch = D().schedule || []; const n = now(), cur = n.getHours() * 60 + n.getMinutes();
  for (let off = 0; off < 8; off++) { const day = DAYS[(n.getDay() + off) % 7];
    for (const s of sch.filter(s => s.day === day).sort((a, b) => mins(a.start) - mins(b.start))) { if (off === 0 && mins(s.end) <= cur) continue; return { s, live: off === 0 && mins(s.start) <= cur }; } }
  return null; }
const doneKey = t => `21t-done:${t.subject}|${t.title}|${t.due}`;
function board() {
  $$(".tabs [role=tab]").forEach(b => b.setAttribute("aria-selected", b.id === "t-" + tab));
  const box = $("#boardBody"), d = D();
  if (tab === "sched") {
    const sch = d.schedule || []; if (!sch.length) { box.innerHTML = empty("Schedule not added yet.", "schedule", "Use the official semester schedule only."); return; }
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].filter(x => sch.some(s => s.day === x)); const today = DAYS[now().getDay()];
    if (!sDay || !days.includes(sDay)) sDay = days.includes(today) ? today : days[0];
    const nc = nextClass();
    box.innerHTML = `<div class="days">${days.map(x => `<button data-day="${x}" aria-pressed="${x === sDay}">${x}${x === today ? " ·" : ""}</button>`).join("")}</div><div class="rows">${sch.filter(s => s.day === sDay).sort((a, b) => mins(a.start) - mins(b.start)).map(s => {
      const nx = nc && nc.s === s; return `<div class="rowi ${nx ? "next" : ""}"><div class="t">${t12(s.start)}<small>to ${t12(s.end)}</small></div><div><b>${esc(s.title)}</b><div class="m">${esc(s.code)}${s.instructor ? " · " + esc(s.instructor) : ""} · ${esc(s.room)}</div></div>
      <span class="pill ${nx ? "y" : s.modality === "Online" ? "c" : ""}">${nx ? (nc.live ? "Happening now" : "Next class") : esc(s.modality)}</span></div>`; }).join("")}</div>${sampleTag()}`;
  } else if (tab === "dead") {
    const t = [...(d.tasks || [])].sort((a, b) => (isPast(a.due) - isPast(b.due)) || (parse(a.due) - parse(b.due)) * (isPast(a.due) ? -1 : 1));
    if (!t.length) { box.innerHTML = empty("No deadlines added yet.", "tasks"); return; }
    box.innerHTML = `<div class="hint"><img src="${IMG}star-drip.webp" alt=""><span>Ticks are personal and stay on this device. They aren't proof of submission and this page isn't linked to any LMS.</span></div>
    <div class="rows">${t.map(x => { const i = d.tasks.indexOf(x), boss = /exam/i.test(x.type), past = isPast(x.due), done = store.get(doneKey(x)) === "1", n = dayDiff(x.due);
      return `<div class="rowi ${boss ? "boss" : ""} ${past ? "past" : ""} ${done ? "done" : ""}"><div class="t">${fmt(x.due).split(" · ")[0]}<small>${hasTime(x.due) ? fmt(x.due).split(" · ")[1] + " · " : ""}${rel(x.due)}</small></div>
      <div><b>${esc(x.title)}</b><div class="m">${esc(x.subject)} · ${boss ? `<span style="color:var(--pink)">Boss battle · ${esc(x.type)}</span>` : esc(x.type)}</div><div class="m">${esc(x.details || "")}</div></div>
      <div style="display:grid;justify-items:end;gap:4px">${past ? '<span class="pill">Due date passed</span>' : n <= 2 ? '<span class="pill pink">Due soon</span>' : '<span class="pill g">Open</span>'}
      <label class="check"><input type="checkbox" data-done="${i}" ${done ? "checked" : ""}> Done</label></div></div>`; }).join("")}</div>${sampleTag()}`;
  } else {
    const a = [...(d.announcements || [])].sort((x, y) => (y.pinned ? 1 : 0) - (x.pinned ? 1 : 0) || parse(y.date) - parse(x.date));
    if (!a.length) { box.innerHTML = empty("No announcements yet.", "announcements", "Post verified notices only, with a date and source."); return; }
    box.innerHTML = `<div class="rows">${a.map(x => { const u = x.action && safeUrl(x.action.url); const imp = x.priority === "critical" || x.priority === "important";
      return `<div class="rowi ${x.pinned ? "pinned" : ""}"><div class="t">${fmt(x.date)}<small>${esc(x.category)}</small></div><div><b>${esc(x.title)}</b><div class="m">${esc(x.body)}</div><div class="m" style="font-size:12.5px">Source: ${esc(x.source || "not stated")}</div>
      ${u ? `<a class="btn ghost sm" style="margin-top:8px" href="${esc(u)}" target="_blank" rel="noopener">${esc(x.action.label || "Open")}</a>` : ""}</div>
      <div style="display:grid;justify-items:end;gap:6px">${imp ? `<img class="ic" src="${IMG}warning-skull.webp" alt="${esc(x.priority)}">` : ""}${x.pinned ? '<span class="pill y">Pinned</span>' : ""}</div></div>`; }).join("")}</div>${sampleTag()}`;
  }
}

/* ── Memories ───────────────────────────────────────────────────────── */
let memCat = "", local = [], lb = [];
const ART = ["slash-blue", "slash-yellow", "slash-green", "slash-purple", "slash-red"];
function memories() {
  const m = D().memories || []; const cats = [...new Set(m.map(x => x.event).filter(Boolean))];
  $("#memFilters").innerHTML = m.length ? [["", "All"], ...cats.map(c => [c, c])].map(([k, l]) => `<button data-mc="${esc(k)}" aria-pressed="${memCat === k}">${esc(l)}</button>`).join("") : "";
  lb = [...local, ...m.filter(x => !memCat || x.event === memCat)];
  $("#memList").innerHTML = lb.length ? `<div class="mems">${lb.map((x, i) => `<button class="card mem reveal in" data-mem="${i}"><div class="ph">${(safeUrl(x.image) || /^blob:/.test(x.image || "")) ? `<img class="photo" src="${esc(x.image)}" alt="${esc(x.alt || x.title)}" loading="lazy">` : `<img class="fx art" src="${IMG}${ART[i % 5]}.webp" alt="">`}
    ${(safeUrl(x.image) || /^blob:/.test(x.image || "")) ? "" : '<span class="pill badge">Photo not added</span>'}</div><div class="body"><div class="meta"><span>${esc(x.event || "Memory")}</span><span>${esc(x.term || x.date || "")}</span></div><h3>${esc(x.title)}</h3><p>${esc(x.caption || "")}</p></div></button>`).join("")}</div>${sampleTag()}`
    : empty("No memories added yet.", "memories", "Add consented photos with captions and alt text.");
}
function memModal(i) { i = (i + lb.length) % lb.length; const x = lb[i];
  openModal(`<button class="close" data-close aria-label="Close">×</button><span class="pill c">${esc(x.event || "Memory")} · ${esc(x.term || x.date || "")}</span><h3 id="dlgTitle">${esc(x.title)}</h3>
  <div class="stage2">${(safeUrl(x.image) || /^blob:/.test(x.image || "")) ? `<img class="photo" src="${esc(x.image)}" alt="${esc(x.alt || x.title)}">` : `<img class="fx art" src="${IMG}${ART[i % 5]}.webp" alt="">`}</div><p>${esc(x.caption || "")}</p>
  <div class="navs"><button data-mem="${i - 1}">‹ Previous</button><span class="pill">${i + 1} / ${lb.length}</span><button data-mem="${i + 1}">Next ›</button></div>`, "wide"); }

/* ── Achievements ───────────────────────────────────────────────────── */
function achievements() {
  const a = D().achievements || [];
  $("#achList").innerHTML = a.length ? `<div class="track">${a.map(x => `<div class="lvl reveal ${x.unlocked ? "" : "locked"}"><span class="node"><img src="${IMG}${x.unlocked ? "star-gold" : "star-drip"}.webp" alt=""></span>
    <div class="card"><div class="yr">${esc(x.unlocked ? x.date || "Cleared" : "Locked · on the horizon")}</div><h3>${esc(x.title)}</h3><p>${esc(x.detail || "")}</p></div></div>`).join("")}</div>${sampleTag()}`
    : empty("No achievements added yet.", "achievements", "Shared milestones only, with the class's okay.");
}

/* ── Academic recognitions ──────────────────────────────────────────── */
const RK = "21t-recognitions"; let recCat = "";
const localRecs = () => { try { return JSON.parse(store.get(RK) || "[]"); } catch (e) { return []; } };
function recognitions() {
  const base = (D().recognitions || []).filter(r => mode === "sample" || r.consent !== false).map(r => ({ ...r })), all = base;
  const cats = [...new Set(all.map(r => r.category).filter(Boolean))];
  $("#recFilters").innerHTML = all.length ? [["", "All"], ...cats.map(c => [c, c])].map(([k, l]) => `<button data-rc="${esc(k)}" aria-pressed="${recCat === k}">${esc(l)}</button>`).join("") : "";
  const list = all.filter(r => !recCat || r.category === recCat);
  $("#recList").innerHTML = !all.length ? empty("No recognitions added yet.", "recognitions", "Add one below, with the student's permission.")
    : list.length ? `<div class="recs">${list.map(r => `<article class="card rec reveal in ${r.local != null ? "has-local" : ""}"><img class="seal" src="${IMG}star-gold.webp" alt="">
      <span class="pill ${r.category === "Dean's List" ? "y" : r.category === "Competition" ? "pink" : r.category === "Scholarship" ? "g" : "c"} cat">${esc(r.category || "Recognition")}</span>
      <h3>${esc(r.title)}</h3><div class="who">${esc(r.name)}</div><div class="term">${esc(r.term || "")}${r.date ? " · " + esc(r.date) : ""}</div>${r.details ? `<p>${esc(r.details)}</p>` : ""}
      ${r.local != null ? `<span class="pill local">On this device</span><button class="del" data-rdel="${r.local}" aria-label="Remove this recognition from this device">×</button>` : ""}</article>`).join("")}</div>${base.length && mode === "sample" ? sampleTag() : ""}`
    : `<p class="note">No recognitions in this category yet.</p>`;
}
/* ── Events ─────────────────────────────────────────────────────────── */
let evWhen = "upcoming";
function events() {
  const e = D().events || [];
  $("#evFilters").innerHTML = e.length ? [["upcoming", "Upcoming"], ["past", "Done"], ["all", "All"]].map(([k, l]) => `<button data-ew="${k}" aria-pressed="${evWhen === k}">${l}</button>`).join("") : "";
  const list = e.filter(x => evWhen === "all" || (evWhen === "past" ? isPast(x.date) : !isPast(x.date))).sort((a, b) => (parse(a.date) - parse(b.date)) * (evWhen === "past" ? -1 : 1));
  $("#evList").innerHTML = !e.length ? empty("No events added yet.", "events", "Keep private invites and meeting links in the class chat.")
    : list.length ? `<div class="evs">${list.map(x => { const d = parse(x.date), past = isPast(x.date), n = dayDiff(x.date);
      return `<article class="card ev reveal in ${past ? "past" : ""}"><div class="date"><b>${d ? d.getDate() : "?"}</b><span>${d ? d.toLocaleDateString("en-US", { month: "short" }) : ""}</span></div>
      <div class="info"><span class="pill ${past ? "" : n === 0 ? "pink" : "y"}">${past ? "Mission complete" : n === 0 ? "Today" : rel(x.date)}</span><h3>${esc(x.title)}</h3><p>${fmt(x.date)}${x.place ? " · " + esc(x.place) : ""}</p><p style="margin-top:6px">${esc(x.details || "")}</p></div></article>`; }).join("")}</div>${sampleTag()}`
    : `<p class="note">Nothing here yet.</p>`;
}

/* ── Freedom wall (this device only) ────────────────────────────────── */
const WK = "21t-wall";
const notes = () => { try { return JSON.parse(store.get(WK) || "[]"); } catch (e) { return []; } };
function wall() {
  const n = notes(); const seed = { msg: "Welcome to the 21T wall! Leave a message for the section.", name: "21T", seed: true };
  $("#notes").innerHTML = [...n.slice().reverse(), seed].map((x, i) => `<div class="bubble" style="--r:${[-2, 1.5, -1, 2, -1.5][i % 5]}deg">${i % 3 === 0 ? `<img class="pin" src="${IMG}star-drip.webp" alt="">` : ""}
    <p>${esc(x.msg)}</p><div class="by"><span>— ${esc(x.name || "Anonymous")}${x.at ? " · " + esc(x.at) : ""}</span>${x.seed ? "" : `<button class="x" data-del="${n.length - 1 - i}" aria-label="Delete this note">×</button>`}</div></div>`).join("");
}

/* ── Modal ──────────────────────────────────────────────────────────── */
let lastFocus = null;
function openModal(html, cls) { lastFocus = lastFocus || document.activeElement; const m = $("#modal"); $("#dialog").className = "dialog " + (cls || ""); $("#dialog").innerHTML = html; m.hidden = false; $("[data-close]", m).focus(); document.body.style.overflow = "hidden"; }
function closeModal() { $("#modal").hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); lastFocus = null; }
function toast(msg, img = "star-gold") { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = `<img src="${IMG}${img}.webp" alt="">${esc(msg)}`; document.body.append(t); setTimeout(() => t.remove(), 2600); }

/* ── Render all ─────────────────────────────────────────────────────── */
function renderAll() { about(); officers(); board(); memories(); achievements(); recognitions(); events(); wall(); observe();
  const mb = $("#modeBtn"); mb.hidden = mode !== "sample"; mb.textContent = "Sample preview · exit"; }

/* ── Events ─────────────────────────────────────────────────────────── */
document.addEventListener("click", e => {
  const t = e.target.closest("button, a"); if (!t) { if (e.target.id === "modal") closeModal(); return; }
  if (t.id === "modeBtn") { try { sessionStorage.removeItem("21t-preview"); } catch (e) {} mode = "real"; renderAll(); statics(); return; }
  if (t.id === "burger") { const d = $("#drawer"); d.hidden = !d.hidden; t.setAttribute("aria-expanded", !d.hidden); return; }
  if (t.closest("#drawer")) { $("#drawer").hidden = true; $("#burger").setAttribute("aria-expanded", "false"); }
  if (t.matches("[data-close]")) { closeModal(); return; }
  if (t.dataset.off != null) { officerModal(+t.dataset.off); return; }
  if (t.dataset.mem != null) { memModal(+t.dataset.mem); return; }
  if (t.dataset.mc != null) { memCat = t.dataset.mc; memories(); return; }
  if (t.dataset.ew) { evWhen = t.dataset.ew; events(); return; }
  if (t.dataset.rc != null) { recCat = t.dataset.rc; recognitions(); return; }
  if (t.dataset.day) { sDay = t.dataset.day; board(); return; }
  if (t.id && t.id.startsWith("t-")) { tab = t.id.slice(2); board(); t.focus(); return; }
  if (t.dataset.del != null) { const n = notes(); n.splice(+t.dataset.del, 1); store.set(WK, JSON.stringify(n)); wall(); return; }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#modal").hidden) closeModal();
  if (!$("#modal").hidden && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { const b = $$(".dialog .navs button")[e.key === "ArrowLeft" ? 0 : 1]; if (b) b.click(); }
  if (e.target.matches && e.target.matches(".tabs [role=tab]") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    const ts = $$(".tabs [role=tab]"), i = ts.indexOf(e.target), j = (i + (e.key === "ArrowRight" ? 1 : -1) + ts.length) % ts.length; ts[j].click(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "wMsg") { const n = e.target.value.length, c = $("#wCount"); c.textContent = `${n} / 280`; c.classList.toggle("over", n > 280); }
});
document.addEventListener("change", e => {
  if (e.target.dataset.done != null) { const t = D().tasks[+e.target.dataset.done]; store.set(doneKey(t), e.target.checked ? "1" : "0"); e.target.closest(".rowi").classList.toggle("done", e.target.checked); if (e.target.checked) toast("Quest marked done on this device", "star-drip"); }
  if (e.target.id === "pics") { [...e.target.files].slice(0, 30).forEach(f => local.push({ title: f.name.replace(/\.[^.]+$/, ""), caption: "Previewed from your device", image: URL.createObjectURL(f), alt: f.name, event: "Preview" })); memories(); e.target.value = ""; toast("Photos previewed. Nothing was uploaded.", "star-gold"); }
});
$("#wallForm").addEventListener("submit", e => { e.preventDefault(); const msg = $("#wMsg").value.trim(); if (!msg) { $("#wMsg").focus(); return; }
  if (msg.length > 280) { toast("Keep it under 280 characters", "warning-skull"); return; }
  const n = notes(); n.push({ msg, name: $("#wName").value.trim(), at: now().toLocaleDateString("en-US", { month: "short", day: "numeric" }) }); store.set(WK, JSON.stringify(n.slice(-60)));
  $("#wMsg").value = ""; $("#wCount").textContent = "0 / 280"; wall(); toast("Message posted to the wall"); });

/* ── Header, nav highlight, reveals ─────────────────────────────────── */
const top = $("#top"); const onScroll = () => top.classList.toggle("scrolled", scrollY > 20); addEventListener("scroll", onScroll, { passive: true }); onScroll();
const navObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$(".links a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => navObs.observe(s));
const revObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); } }), { threshold: .12 });
function observe() { $$(".reveal:not(.in)").forEach(el => RM ? el.classList.add("in") : revObs.observe(el)); }

/* ── Drifting sparks (background) ───────────────────────────────────── */
const sc = $("#sparks"), sx = sc.getContext("2d"); let sparks = [], sraf = 0;
function sizeSparks() { const dpr = Math.min(devicePixelRatio || 1, 2); sc.width = innerWidth * dpr; sc.height = innerHeight * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sparks = Array.from({ length: Math.round(innerWidth * innerHeight / 26000) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, l: 6 + Math.random() * 22, v: .3 + Math.random() * .9,
    a: .15 + Math.random() * .45, c: Math.random() < .2 ? "255,229,0" : "0,200,255" })); }
function drawSparks() { sx.clearRect(0, 0, innerWidth, innerHeight); sx.lineCap = "round";
  for (const p of sparks) { if (!RM) { p.x += p.v * .55; p.y -= p.v; if (p.y < -30 || p.x > innerWidth + 30) { p.y = innerHeight + 20; p.x = Math.random() * innerWidth - 100; } }
    sx.strokeStyle = `rgba(${p.c},${p.a})`; sx.lineWidth = 1.4; sx.beginPath(); sx.moveTo(p.x, p.y); sx.lineTo(p.x - p.l * .48, p.y + p.l * .88); sx.stroke(); }
  if (!RM && !document.hidden) sraf = requestAnimationFrame(drawSparks); }
sizeSparks(); drawSparks(); addEventListener("resize", () => { sizeSparks(); if (RM) drawSparks(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !RM) { cancelAnimationFrame(sraf); sraf = requestAnimationFrame(drawSparks); } });

/* ── Lightning crackling off the logo on the arcade screen ──────────── */
const bc = $("#bolts"), bx = bc.getContext("2d"), logo = $("#logo"); let arcs = [], heroOn = true, braf = 0, nextStrike = 0;
function sizeBolts() { const r = bc.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); bc.width = r.width * dpr; bc.height = r.height * dpr; bx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function path(x1, y1, x2, y2, d, out) { if (d < 3) { out.push([x2, y2]); return; } const mx = (x1 + x2) / 2 + (Math.random() - .5) * d, my = (y1 + y2) / 2 + (Math.random() - .5) * d;
  path(x1, y1, mx, my, d / 2, out); path(mx, my, x2, y2, d / 2, out); }
function strike(burst) { const c = bc.getBoundingClientRect(), l = logo.getBoundingClientRect(); const cx = l.left - c.left + l.width / 2, cy = l.top - c.top + l.height / 2, R = Math.max(l.width, l.height) / 2;
  const n = burst ? 4 : 1 + (Math.random() < .5 ? 1 : 0);
  for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, r1 = R * (.55 + Math.random() * .15), r2 = R * (1.05 + Math.random() * .45), b = a + (Math.random() - .5) * .9;
    const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1, x2 = cx + Math.cos(b) * r2, y2 = cy + Math.sin(b) * r2;
    const pts = [[x1, y1]]; path(x1, y1, x2, y2, Math.hypot(x2 - x1, y2 - y1) * .45, pts);
    const br = []; if (Math.random() < .7) { const m = pts[Math.floor(pts.length * (.3 + Math.random() * .4))], ba = Math.atan2(m[1] - cy, m[0] - cx) + (Math.random() - .5) * 1.4, bl = R * (.15 + Math.random() * .25);
      br.push([m[0], m[1]]); path(m[0], m[1], m[0] + Math.cos(ba) * bl, m[1] + Math.sin(ba) * bl, bl * .5, br); }
    arcs.push({ pts, br, life: 1, col: Math.random() < .3 ? "255,229,0" : "0,245,255" }); }
  logo.classList.add("zap"); setTimeout(() => logo.classList.remove("zap"), 120); }
function stroke(pts, w, c) { bx.lineWidth = w; bx.strokeStyle = c; bx.beginPath(); pts.forEach(([x, y], i) => i ? bx.lineTo(x, y) : bx.moveTo(x, y)); bx.stroke(); }
function drawBolts(t) { const r = bc.getBoundingClientRect(); bx.clearRect(0, 0, r.width, r.height); bx.lineJoin = "miter";
  if (t > nextStrike) { strike(); nextStrike = t + 900 + Math.random() * 2000; }
  for (const a of arcs) { bx.globalAlpha = a.life; bx.shadowBlur = 16; bx.shadowColor = `rgb(${a.col})`; stroke(a.pts, 4.5, `rgba(${a.col},.45)`); bx.shadowBlur = 0; stroke(a.pts, 1.7, "#fff");
    if (a.br.length) stroke(a.br, 1.2, `rgba(${a.col},.9)`); a.life -= .07; }
  bx.globalAlpha = 1; arcs = arcs.filter(a => a.life > 0);
  if (heroOn && !document.hidden) braf = requestAnimationFrame(drawBolts); }
sizeBolts(); addEventListener("resize", sizeBolts);
if (!RM) { new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; cancelAnimationFrame(braf); if (heroOn) braf = requestAnimationFrame(drawBolts); }).observe($("#stage"));
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(braf); if (!document.hidden && heroOn) braf = requestAnimationFrame(drawBolts); });
  $("#screen").addEventListener("pointerenter", () => { nextStrike = 0; });
  $("#screen").addEventListener("click", () => strike(true)); }

/* ── Parallax: pointer tilt on the hero, scroll drift on the backdrop ── */
if (!RM) { const st = $("#stage"), hb = $(".room"), hero = $("#home");
  hero.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = hero.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width - .5).toFixed(3), my = ((e.clientY - r.top) / r.height - .5).toFixed(3); [st, $(".floaters")].forEach(el => { el.style.setProperty("--mx", mx); el.style.setProperty("--my", my); }); });
  hero.addEventListener("pointerleave", () => { [st, $(".floaters")].forEach(el => { el.style.setProperty("--mx", 0); el.style.setProperty("--my", 0); }); });
  let tick = false; addEventListener("scroll", () => { if (tick) return; tick = true; requestAnimationFrame(() => { const y = Math.min(scrollY, innerHeight); hb.style.setProperty("--py", (y * .25).toFixed(1) + "px"); tick = false; }); }, { passive: true }); }

/* ── Static bits (re-run when section info loads) ───────────────────── */
function statics() {
const rt = $(".room-title"); if (rt) { if (SEC.topTitle) rt.textContent = SEC.topTitle; }
const w1 = $(".mq .w1"), w2 = $(".mq .w2"); if (w1 && SEC.marquee1) w1.textContent = SEC.marquee1; if (w2 && SEC.marquee2) w2.textContent = SEC.marquee2; if (typeof fitMarquee === "function") setTimeout(fitMarquee, 50);
$("#tz").textContent = TZ;
$("#ay").textContent = SEC.academicYear ? SEC.academicYear : "A.Y. not added yet";
$("#offCap").textContent = SEC.academicYear ? "A.Y. " + SEC.academicYear.replace(/^A\.?Y\.?\s*/i, "") : "Party leaders";
$("#footAy").textContent = `© 21T${SEC.academicYear ? " · " + SEC.academicYear : ""}${SEC.university ? " · " + SEC.university : ""}`;
const c = CFG.contact || {};
$("#footContact").innerHTML = (c.channel ? (safeUrl(c.channelUrl) ? `<a href="${esc(c.channelUrl)}" target="_blank" rel="noopener">${esc(c.channel)}</a>` : esc(c.channel)) : "Class contact channel not added yet.") +
  (CFG.socials || []).filter(s => safeUrl(s.url)).map(s => `<br><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("");
$("#footFix").textContent = c.corrections ? `Name or photo changed or removed? ${c.corrections}` : "Want your name or photo changed or removed? Message the class officers.";
$("#footOfficial").textContent = CFG.isOfficial ? "Authorized by the university." : "Student-made class-section site. Not an official university portal.";
}
statics();
renderAll();

/* ── Admin panel (visible to the owner and editors) ────────────────── */
const ap = $("#adminPanel");
function openAdmin() { ap.hidden = false; document.body.style.overflow = "hidden"; $("#adminClose").focus(); }
function closeAdmin() { ap.hidden = true; document.body.style.overflow = ""; if (location.hash === "#admin") location.hash = "home"; }
$("#adminBtn").addEventListener("click", openAdmin); $("#adminClose").addEventListener("click", closeAdmin);
addEventListener("hashchange", () => { if (location.hash === "#admin") openAdmin(); }); if (location.hash === "#admin") openAdmin();
document.addEventListener("keydown", e => { if (e.key === "Escape" && !ap.hidden && $("#modal").hidden) closeAdmin(); });
(async () => { const use = window.claude && typeof window.claude.use === "function" ? window.claude.use : null;
  if (!use) { if (CFG.github) { $("#adminLink").hidden = false; } return; }
  const user = await use("user"); if (!user) return; let ok = false;
  try { ok = (await user.canEdit()) || (await user.isOwner()); } catch (e) {}
  if (ok) { $("#adminBtn").hidden = false; $("#adminLink").hidden = false; } })();

/* ── Arcade buttons pop a burst ───────────────────────────────────────── */
$$(".abtn").forEach((b, i) => b.addEventListener("click", () => { if (RM) return; const r = b.getBoundingClientRect(), p = document.createElement("img");
  p.className = "pop"; p.alt = ""; p.src = IMG + (i ? "burst-wabam" : "burst-poof") + ".webp"; p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top - 30 + "px"; document.body.append(p); setTimeout(() => p.remove(), 750); }));

/* ── Keep the marquee text inside the yellow box ─────────────────────── */
function fitMarquee() { const box = $(".marquee"), t = $(".mq"); if (!box || !t) return; t.style.fontSize = ""; let fs = parseFloat(getComputedStyle(t).fontSize), n = 0;
  while ((t.scrollWidth > box.clientWidth * .9 || t.offsetHeight > box.clientHeight * .86) && n++ < 40) { fs *= .95; t.style.fontSize = fs + "px"; } }
fitMarquee(); setTimeout(fitMarquee, 600); setTimeout(fitMarquee, 2000); addEventListener("resize", fitMarquee); if (document.fonts) document.fonts.ready.then(fitMarquee);

/* ── Shared class content (saved from admin.html) ───────────────────── */
(async () => {
  const use = window.claude && typeof window.claude.use === "function" ? window.claude.use : null; if (!use) return;
  const db = await use("db"); if (!db) return;
  const LISTS = ["officers", "schedule", "tasks", "announcements", "events", "achievements", "recognitions", "memories"];
  db.collection("site").onSnapshot(snap => {
    snap.docs.forEach(d => { const v = d.data() || {};
      if (d.id === "config") {
        ["program", "university", "yearLevel", "academicYear", "semester", "intro", "topTitle", "marquee1", "marquee2"].forEach(k => { if (typeof v[k] === "string") SEC[k] = v[k]; });
        CFG.contact = { channel: v.channel || "", channelUrl: v.channelUrl || "", corrections: v.corrections || "" };
        CFG.socials = Array.isArray(v.socials) ? v.socials : []; CFG.isOfficial = !!v.isOfficial;
      } else if (LISTS.includes(d.id) && Array.isArray(v.items)) {
        window.CLASS_DATA[d.id] = d.id === "announcements" ? v.items.map(a => a.actionUrl ? { ...a, action: { label: a.actionLabel || "Open", url: a.actionUrl } } : a) : v.items;
      } });
    renderAll(); statics();
  }, () => {});
})();
}
