/* =========================================================
   COMMON — shell rendering, navigation, role gating, helpers
   ========================================================= */

const NAV_ITEMS = [
  { section: "Production Floor", items: [
    { id:"dashboard", label:"KPI OEE Dashboard", href:"dashboard.html", roles:["operator","leader","sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><path d="M4 19V10M12 19V5M20 19v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
    { id:"timeline", label:"OEE Timeline & Reasons", href:"timeline.html", roles:["operator","leader","sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><rect x="3" y="10" width="6" height="8" rx="1" stroke="currentColor" stroke-width="2"/><rect x="9" y="5" width="6" height="13" rx="1" stroke="currentColor" stroke-width="2"/><rect x="15" y="13" width="6" height="5" rx="1" stroke="currentColor" stroke-width="2"/></svg>' },
    { id:"reject", label:"Reject Dashboard", href:"reject.html", roles:["operator","leader","sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><path d="M12 2 2 21h20L12 2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v5M12 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
  ]},
  { section: "Master Data", items: [
    { id:"asset", label:"Asset Run Rate", href:"asset-management.html", roles:["leader","sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><path d="M4 4h7v7H4V4Zm9 0h7v4h-7V4Zm0 7h7v9h-7v-9ZM4 14h7v6H4v-6Z" stroke="currentColor" stroke-width="2"/></svg>' },
    { id:"fgrunrate", label:"FG Run Rate History", href:"fg-runrate.html", roles:["leader","sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><path d="M4 5h16M4 12h16M4 19h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
  ]},
  { section: "Administration", items: [
    { id:"issue", label:"Issue Management", href:"issue-management.html", roles:["sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><path d="M12 3 3 7v6c0 5 4 8 9 8s9-3 9-8V7l-9-4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' },
    { id:"shift", label:"Shift Management", href:"shift-management.html", roles:["sectionhead"],
      icon:'<svg viewBox="0 0 24 24" fill="none" class="ico"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
  ]},
];

const ROLE_LABELS = {
  operator: "Operator",
  leader: "Leader",
  sectionhead: "Section Head Production"
};

function getRole(){
  return sessionStorage && sessionStorage.getItem ? (window.__role || "operator") : "operator";
}

function buildShell(activeId, roleFromPage){
  // role state lives only in-memory for this session (module-level var), default operator
  if(!window.__role) window.__role = roleFromPage || "operator";

  const shell = document.createElement("div");
  shell.className = "app-shell";

  const scrim = document.createElement("div");
  scrim.className = "sidebar-scrim";
  scrim.id = "sidebarScrim";

  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";
  sidebar.id = "sidebar";
  sidebar.innerHTML = `
    <div class="sidebar-brand">
      <div class="logo-mark">FR</div>
      <div class="brand-text"><strong>FRO MES</strong><span>OEE Dashboard</span></div>
    </div>
    <div class="role-switcher">
      <label for="roleSelect">Viewing as</label>
      <select id="roleSelect">
        <option value="operator">Operator</option>
        <option value="leader">Leader</option>
        <option value="sectionhead">Section Head Production</option>
      </select>
    </div>
    <nav class="nav-group" id="navGroup"></nav>
    <div class="sidebar-foot">
      <span><strong>Paragon</strong> · Supply Chain</span>
      <span>FRO OEE Dashboard v1.0</span>
    </div>
  `;

  const mainCol = document.createElement("div");
  mainCol.className = "main-col";
  mainCol.id = "mainCol";

  shell.appendChild(sidebar);
  shell.appendChild(mainCol);
  document.body.prepend(scrim);
  document.body.prepend(shell);

  renderNav(activeId);

  document.getElementById("roleSelect").value = window.__role;
  document.getElementById("roleSelect").addEventListener("change", (e)=>{
    window.__role = e.target.value;
    renderNav(activeId);
    document.dispatchEvent(new CustomEvent("role-changed", { detail:{ role: window.__role }}));
  });

  scrim.addEventListener("click", ()=>{
    sidebar.classList.remove("open");
    scrim.classList.remove("show");
  });

  return mainCol;
}

function renderNav(activeId){
  const nav = document.getElementById("navGroup");
  const role = window.__role;
  nav.innerHTML = "";
  NAV_ITEMS.forEach(group=>{
    const visibleItems = group.items.filter(it=>it.roles.includes(role));
    if(visibleItems.length === 0) return;
    const label = document.createElement("div");
    label.className = "nav-section-label";
    label.textContent = group.section;
    nav.appendChild(label);
    group.items.forEach(it=>{
      const allowed = it.roles.includes(role);
      const a = document.createElement("a");
      a.className = "nav-link" + (it.id === activeId ? " active" : "");
      a.href = allowed ? it.href : "#";
      a.dataset.locked = (!allowed).toString();
      a.innerHTML = `${it.icon}<span>${it.label}</span>` + (!allowed ? '<span class="chip gray" style="margin-left:auto;">Locked</span>' : "");
      if(!allowed){
        a.addEventListener("click",(e)=>{ e.preventDefault(); toast(`${it.label} requires ${ROLE_LABELS[it.roles[0]]} access.`); });
      }
      nav.appendChild(a);
    });
  });
}

function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("sidebarScrim").classList.toggle("show");
}

/* ---------- Topbar (machine header) ---------- */
function buildTopbar(container, opts={}){
  const L = MOCK.line;
  const bar = document.createElement("header");
  bar.className = "topbar";
  bar.innerHTML = `
    <button class="hamburger" onclick="toggleSidebar()" aria-label="Open menu">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h16" stroke="#12162B" stroke-width="2" stroke-linecap="round"/></svg>
    </button>
    <div class="line-id">
      <span class="fro-mark">FRO</span>
      <div class="meta">
        <strong>${L.lineCode} | ${L.plant} | ${L.zona}</strong>
        <span>${L.shift} &middot; ${L.date}</span>
      </div>
    </div>
    <div class="clock-chip" id="clockChip">--:--:--</div>
    <span class="status-pill ${L.running ? "on":"off"}"><span class="dot"></span>${L.running ? "Running":"Down"}</span>
    ${opts.showSplit !== false ? `<span class="status-pill ${L.splitLineActive ? "on":"off"}">
      <span class="dot"></span>${L.splitLineActive ? `Split Line Active (${L.splitLineWith})` : "Split Line Inactive"}
    </span>` : ""}
    <div class="topbar-actions hide-mobile" id="topbarActions"></div>
  `;
  container.appendChild(bar);
  tickClock();
  setInterval(tickClock, 1000);

  if(opts.actions !== false){
    const actions = bar.querySelector("#topbarActions");
    actions.innerHTML = `
      <button class="btn btn-green" onclick="toast('Material request sent to warehouse.')">Request Material</button>
      <button class="btn btn-green" onclick="toast('FG Release A triggered.')">FG RLS A</button>
      <button class="btn btn-green" onclick="toast('FG Release B triggered.')">FG RLS B</button>
      <button class="btn btn-blue" onclick="toast('Manual movement panel opened.')">Manual Movement</button>
      <button class="btn btn-red" onclick="toast('Work order finished.')">Finish Work Order</button>
      <button class="btn btn-split" onclick="toast('Split Line control opened.')">Split<br>Line</button>
    `;
  }
  return bar;
}

function tickClock(){
  const el = document.getElementById("clockChip");
  if(!el) return;
  const d = new Date();
  const hh = String(d.getHours()).padStart(2,"0");
  const mm = String(d.getMinutes()).padStart(2,"0");
  const ss = String(d.getSeconds()).padStart(2,"0");
  el.textContent = `${hh}:${mm}:${ss}`;
}

/* ---------- Page heading helper (management pages) ---------- */
function buildPageHeading(container, {crumbs, title, actionsHtml}){
  const wrap = document.createElement("div");
  wrap.className = "page-heading";
  wrap.innerHTML = `
    <div>
      <div class="breadcrumb">${crumbs.map((c,i)=> i===crumbs.length-1 ? `<span class="current">${c}</span>` : `${c}<span class="sep">/</span>`).join("")}</div>
      <h1>${title}</h1>
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">${actionsHtml||""}</div>
  `;
  container.appendChild(wrap);
  return wrap;
}

/* ---------- Modal helpers ---------- */
function openModal(id){
  document.getElementById(id).classList.add("show");
}
function closeModal(id){
  document.getElementById(id).classList.remove("show");
}
document.addEventListener("click",(e)=>{
  if(e.target.classList && e.target.classList.contains("modal-overlay")){
    e.target.classList.remove("show");
  }
});
document.addEventListener("keydown",(e)=>{
  if(e.key === "Escape"){
    document.querySelectorAll(".modal-overlay.show").forEach(m=>m.classList.remove("show"));
  }
});

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  let t = document.getElementById("appToast");
  if(!t){
    t = document.createElement("div");
    t.id = "appToast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.innerHTML = `<span class="dot"></span>${msg}`;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove("show"), 2600);
}

/* ---------- Small utils ---------- */
function fmt(n){ return Number(n).toLocaleString("en-US"); }
function pct(n){ return `${n}%`; }
