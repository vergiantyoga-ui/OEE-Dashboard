/* =========================================================
   OEE Timeline & Input Reason (Page 2) logic
   ========================================================= */
(function(){
  const main = buildShell("timeline");
  buildTopbar(main);
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  const flagSvg = `<svg class="flag" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#fff"/><path d="M9 12.5 11 15l4.5-6" stroke="#2FB768" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const rejectSvg = `<svg class="flag" viewBox="0 0 24 24" fill="none" style="top:-11px;"><circle cx="12" cy="12" r="10" fill="#A82A22"/><path d="M12 7v6m0 4h.01" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;

  // ---------- Render the timeline grid ----------
  const grid = document.getElementById("timelineGrid");
  MOCK.timeline.rows.forEach((row, ri)=>{
    const rowEl = document.createElement("div");
    rowEl.className = "timeline-row";
    if(row.segs.length === 0){
      rowEl.innerHTML = `
        <div class="timeline-hour">${row.hour}</div>
        <div class="timeline-empty">No scheduled activity</div>
        <div class="timeline-meta"></div>
      `;
      grid.appendChild(rowEl);
      return;
    }
    const segsHtml = row.segs.map((seg, si)=>{
      let inner = seg.label || "";
      let flags = "";
      if(seg.flag === "start") flags += flagSvg;
      if(seg.reject) flags += rejectSvg;
      return `<div class="timeline-seg ${seg.type}" style="width:${seg.w}%;" data-row="${ri}" data-seg="${si}" data-reject="${!!seg.reject}">${flags}<span>${inner}</span></div>`;
    }).join("");
    rowEl.innerHTML = `
      <div class="timeline-hour">${row.hour}</div>
      <div class="timeline-track">${segsHtml}</div>
      <div class="timeline-meta">
        <span class="lbl">Output</span><span class="val">${row.output}</span>
        <span class="lbl" style="margin-top:6px;">Schedule Running</span><span class="val">${row.scheduled}</span>
      </div>
    `;
    grid.appendChild(rowEl);
  });

  // Click handling on segments
  grid.addEventListener("click",(e)=>{
    const flag = e.target.closest(".flag");
    const seg = e.target.closest(".timeline-seg");
    if(!seg) return;
    if(flag && seg.dataset.reject === "true"){ openRejectModal(); return; }
    const type = [...seg.classList].find(c=>["run","down","speed","minor","planned"].includes(c));
    if(type === "down") openDowntimeModal("downtime");
    else if(type === "minor") openDowntimeModal("minor");
    else if(type === "speed") openDowntimeModal("speed");
    else if(seg.dataset.reject === "true") openRejectModal();
  });

  grid.querySelectorAll(".timeline-seg.run").forEach(seg=>{
    seg.addEventListener("mouseenter",()=>showTooltip(seg));
    seg.addEventListener("mouseleave",hideTooltip);
  });

  function showTooltip(seg){
    const tt = document.getElementById("hoverTooltip");
    const s = MOCK.timeline.tooltipSample;
    tt.innerHTML = `
      <div class="t-head">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 12.5 11 15l4.5-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
        Production Signal
      </div>
      <div class="t-row"><span class="t-k">Finished Goods</span></div>
      <div class="t-row" style="margin-bottom:6px;"><b>${s.finishedGoods}</b></div>
      <div class="t-row"><span class="t-k">Batch</span><b>${s.batch}</b></div>
      <div class="t-row"><span class="t-k">Time</span><b>${s.time}</b></div>
      <div class="t-row"><span class="t-k">Output (Run Rate)</span><b>${s.output}</b></div>
      <div class="t-row"><span class="t-k">Total Output (Total Reject)</span><b>${s.totalOutput}</b></div>
    `;
    const rect = seg.getBoundingClientRect();
    const gridRect = grid.getBoundingClientRect();
    tt.style.left = Math.max(0, Math.min(gridRect.width - 240, rect.left - gridRect.left)) + "px";
    tt.style.top = (rect.top - gridRect.top - 4) + "px";
    tt.classList.add("show");
  }
  function hideTooltip(){ document.getElementById("hoverTooltip").classList.remove("show"); }

  // ---------- Downtime Overview modal (Uncommented / Planned tabs) ----------
  window.openDowntimeOverview = function(){
    setOverviewTab("uncommented");
    openModal("modalOverview");
  };
  window.setOverviewTab = function(tab){
    document.querySelectorAll("#overviewTabs .tab-btn").forEach(b=>b.classList.toggle("active", b.dataset.tab===tab));
    const list = document.getElementById("overviewList");
    if(tab === "uncommented"){
      list.innerHTML = MOCK.uncommented.map(u=>`
        <div class="cause-card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
          <div style="display:flex; gap:28px; flex-wrap:wrap;">
            <div><div class="eyebrow">Time Range</div><strong>${u.range}</strong></div>
            <div><div class="eyebrow">Duration</div><strong>${u.duration}</strong></div>
            <div><div class="eyebrow">Status</div><span class="chip red">⚠ Action Required</span></div>
          </div>
          <button class="btn btn-navy btn-sm" onclick="closeModal('modalOverview'); openDowntimeModal('downtime')">Classify</button>
        </div>`).join("");
    } else {
      list.innerHTML = MOCK.plannedClassified.map(u=>`
        <div class="cause-card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
          <div style="display:flex; gap:28px; flex-wrap:wrap;">
            <div><div class="eyebrow">Time Range</div><strong>${u.range}</strong></div>
            <div><div class="eyebrow">Duration</div><strong>${u.duration}</strong></div>
            <div><div class="eyebrow">Reason</div><span class="chip green">✓ ${u.reason}</span></div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="closeModal('modalOverview'); openDowntimeModal('downtime')">Edit</button>
        </div>`).join("");
    }
  };

  // ---------- Downtime / Minor Stop / Speed Loss modal ----------
  let dtSelectedCat = 0;
  let dtSelectedReason = 0;
  let dtSelectedMachine = 0;

  window.openDowntimeModal = function(kind){
    const titles = { downtime:"Edit Downtime", minor:"Edit Minor Stop", speed:"Edit Speed Loss" };
    const badges = { downtime:"Downtime", minor:"Minor Stop", speed:"Speed Loss" };
    document.getElementById("dtTitle").textContent = titles[kind] || "Edit Downtime";
    const badge = document.getElementById("dtBadge");
    badge.textContent = badges[kind] || "Downtime";
    badge.className = "chip " + (kind === "speed" || kind === "minor" ? "yellow" : "red");
    dtSelectedCat = 0; dtSelectedReason = 0; dtSelectedMachine = 0;
    renderDtCategories();
    renderDtMachines();
    renderDtCauseList();
    openModal("modalDowntime");
  };

  function renderDtCategories(){
    const wrap = document.getElementById("dtCategories");
    wrap.innerHTML = MOCK.downtimeCategories.map((c,i)=>`
      <button type="button" class="cat-item ${i===dtSelectedCat?'active':''}" onclick="selectDtCat(${i})">
        ${c.name} <span>&rsaquo;</span>
      </button>`).join("");
    renderDtReasons();
  }
  window.selectDtCat = function(i){
    dtSelectedCat = i; dtSelectedReason = 0;
    renderDtCategories();
  };
  function renderDtReasons(){
    const cat = MOCK.downtimeCategories[dtSelectedCat];
    document.getElementById("dtReasonsTitle").textContent = "Reasons: " + cat.name;
    document.getElementById("dtReasons").innerHTML = cat.reasons.map((r,i)=>`
      <div class="reason-item ${i===dtSelectedReason?'selected':''}" onclick="selectDtReason(${i})">
        <span class="radio"></span>${r}
      </div>`).join("");
  }
  window.selectDtReason = function(i){ dtSelectedReason = i; renderDtReasons(); };

  function renderDtMachines(){
    document.getElementById("dtMachines").innerHTML = MOCK.downtimeMachines.map((m,i)=>`
      <button type="button" class="machine-pill ${i===dtSelectedMachine?'active':''}" onclick="selectDtMachine(${i})">${m}</button>`).join("");
  }
  window.selectDtMachine = function(i){ dtSelectedMachine = i; renderDtMachines(); };

  function renderDtCauseList(){
    document.getElementById("dtCauseList").innerHTML = MOCK.downtimeCauseList.map(c=>`
      <div class="cause-card">
        <div class="top"><strong>${c.reason}</strong><span class="edit-link">Edit</span></div>
        <div class="meta">${c.time}</div>
        <div class="meta">Machine: <b>${c.machine}</b></div>
      </div>`).join("");
  }

  // ---------- Reject modal ----------
  let rjSelectedCat = 1;
  let rjSelectedReason = 0;
  let rjSelectedMachine = 0;

  window.openRejectModal = function(){
    rjSelectedCat = 1; rjSelectedReason = 0; rjSelectedMachine = 0;
    renderRjCategories();
    renderRjMachines();
    renderRjCauseList();
    openModal("modalReject");
  };
  function renderRjCategories(){
    document.getElementById("rjCategories").innerHTML = MOCK.rejectCategories.map((c,i)=>`
      <button type="button" class="cat-item ${i===rjSelectedCat?'active':''}" onclick="selectRjCat(${i})">
        ${c.name} <span>&rsaquo;</span>
      </button>`).join("");
    renderRjReasons();
  }
  window.selectRjCat = function(i){ rjSelectedCat = i; rjSelectedReason = 0; renderRjCategories(); };
  function renderRjReasons(){
    const cat = MOCK.rejectCategories[rjSelectedCat];
    document.getElementById("rjReasonsTitle").textContent = "Reasons: " + cat.name;
    document.getElementById("rjReasons").innerHTML = cat.reasons.map((r,i)=>`
      <div class="reason-item ${i===rjSelectedReason?'selected':''}" onclick="selectRjReason(${i})">
        <span class="radio"></span>${r}
      </div>`).join("");
  }
  window.selectRjReason = function(i){ rjSelectedReason = i; renderRjReasons(); };
  function renderRjMachines(){
    document.getElementById("rjMachines").innerHTML = MOCK.rejectMachines.map((m,i)=>`
      <button type="button" class="machine-pill ${i===rjSelectedMachine?'active':''}" onclick="selectRjMachine(${i})">${m}</button>`).join("");
  }
  window.selectRjMachine = function(i){ rjSelectedMachine = i; renderRjMachines(); };
  function renderRjCauseList(){
    document.getElementById("rjCauseList").innerHTML = MOCK.rejectCauseList.map(c=>`
      <div class="cause-card">
        <div class="top"><strong>${c.reason}</strong><span class="edit-link">Edit</span></div>
        <div class="meta">${c.qty}</div>
        <div class="meta">Machine: <b>${c.machine}</b></div>
      </div>`).join("");
  }

  window.saveClassification = function(kind){
    closeModal(kind === "reject" ? "modalReject" : "modalDowntime");
    toast(kind === "reject" ? "Reject classification saved." : "Downtime classification saved.");
  };
})();
