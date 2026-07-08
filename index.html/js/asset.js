/* =========================================================
   Asset Management — Master Data Run Rate Mesin (A1.D)
   ========================================================= */
(function(){
  const main = buildShell("asset", "leader");
  buildTopbar(main, { showSplit:false, actions:false });
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  const treeEl = document.getElementById("assetTree");

  function renderNode(node, depth){
    const wrap = document.createElement("div");
    const hasChildren = node.children && node.children.length;
    const isDarkLevel = depth <= 2;
    const row = document.createElement("div");
    row.className = "asset-node " + (node.selected ? "selected" : (isDarkLevel ? "dark" : "light"));
    row.style.marginLeft = (depth * 14) + "px";
    row.innerHTML = `
      ${hasChildren ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" style="flex:none;"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.4"/></svg>` : `<span style="width:11px;"></span>`}
      <span class="badge-n">${node.count ?? ""}</span>
      <span>${node.label}</span>
      ${node.seq ? `<span class="seq-tag">${node.seq}</span>` : ""}
    `;
    row.addEventListener("click", ()=> selectNode(node, row));
    wrap.appendChild(row);
    if(hasChildren){
      node.children.forEach(child => wrap.appendChild(renderNode(child, depth+1)));
    }
    return wrap;
  }

  function selectNode(node, rowEl){
    document.querySelectorAll(".asset-node").forEach(n=>n.classList.remove("selected"));
    rowEl.classList.add("selected");
    const cfg = MOCK.assetConfig;
    document.getElementById("cfgName").value = node.label.toUpperCase();
    document.getElementById("cfgOperation").value = node.seq || cfg.operation;
    document.getElementById("cfgWeightage").value = cfg.weightage;
  }

  treeEl.appendChild(renderNode(MOCK.assetHierarchy, 0));

  function findSelected(node){
    if(node.selected) return node;
    if(node.children) for(const c of node.children){ const r = findSelected(c); if(r) return r; }
    return null;
  }
  const initial = findSelected(MOCK.assetHierarchy) || MOCK.assetHierarchy;
  document.getElementById("cfgName").value = initial.label.toUpperCase();
  document.getElementById("cfgOperation").value = MOCK.assetConfig.operation;
  document.getElementById("cfgWeightage").value = MOCK.assetConfig.weightage;

  document.getElementById("childProcessBody").innerHTML = MOCK.assetConfig.childProcesses.map(cp=>`
    <tr>
      <td class="strong">${cp.machine}</td>
      <td><input type="number" value="${cp.stdRunRate}" disabled></td>
      <td><input type="number" value="${cp.weightage}" disabled></td>
    </tr>`).join("");

  document.getElementById("representativeAsset").innerHTML = `
    <div class="asset-node dark">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.4"/></svg>
      <span class="badge-n">${MOCK.assetConfig.operation}</span><span>${initial.label.toUpperCase()}</span>
    </div>
    ${MOCK.assetConfig.childProcesses.map(cp=>`
      <div class="asset-node light" style="margin-left:14px;"><span style="width:11px;"></span><span>${cp.machine}</span></div>`).join("")}
  `;

  function applyRoleLock(){
    const role = window.__role;
    const isLeader = role === "leader";
    document.getElementById("roBanner").style.display = isLeader ? "flex" : "none";
    document.querySelectorAll("#cfgName,#cfgOperation,#cfgWeightage").forEach(el=>el.disabled = isLeader);
    document.querySelectorAll("#childProcessBody input").forEach(el=>el.disabled = isLeader);
    document.getElementById("saveBtn").style.display = isLeader ? "none" : "inline-flex";
  }
  applyRoleLock();
  document.addEventListener("role-changed", applyRoleLock);
})();
