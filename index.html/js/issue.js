/* =========================================================
   Master Data Issue Management (A6) logic
   ========================================================= */
(function(){
  const main = buildShell("issue", "sectionhead");
  buildTopbar(main, { showSplit:false, actions:false });
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  const treeEl = document.getElementById("issueTree");

  function render(){
    treeEl.innerHTML = "";
    MOCK.issueHierarchy.forEach(parentGroup=>{
      const parentRow = document.createElement("div");
      parentRow.className = "issue-parent-row";
      parentRow.innerHTML = `<span class="issue-dot ${parentGroup.dot}"></span>${parentGroup.parent}`;
      treeEl.appendChild(parentRow);

      parentGroup.categories.forEach(cat=>{
        const catRow = document.createElement("div");
        catRow.className = "issue-cat-row";
        catRow.dataset.expanded = "true";
        catRow.innerHTML = `
          <svg class="chevron" viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.4"/></svg>
          <span class="issue-dot ${parentGroup.dot}"></span>
          <span class="grow">${cat.name}</span>
          <button class="icon-btn" title="Add child issue">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
          </button>
        `;
        const childWrap = document.createElement("div");
        cat.children.forEach(child=>{
          const childRow = document.createElement("div");
          childRow.className = "issue-child-row";
          childRow.textContent = child;
          childWrap.appendChild(childRow);
        });

        catRow.addEventListener("click",(e)=>{
          if(e.target.closest(".icon-btn")) return;
          const expanded = catRow.dataset.expanded === "true";
          catRow.dataset.expanded = (!expanded).toString();
          catRow.querySelector(".chevron").style.transform = expanded ? "rotate(-90deg)" : "rotate(0deg)";
          childWrap.style.display = expanded ? "none" : "block";
        });
        catRow.querySelector(".icon-btn").addEventListener("click",(e)=>{
          e.stopPropagation();
          openAddChild(cat.name);
        });

        treeEl.appendChild(catRow);
        treeEl.appendChild(childWrap);
      });
    });
  }
  render();

  window.openAddChild = function(parentName){
    document.getElementById("addChildParent").textContent = parentName;
    const options = [
      "UU - Downtime Idle Packaging","UU - Downtime Idle Bulk","UU - Downtime Idle Operator",
      "UU - Downtime Performa Packaging","UU - Downtime Performa Bulk"
    ];
    document.getElementById("addChildOptions").innerHTML = options.map((o,i)=>`
      <label style="display:flex; align-items:center; gap:10px; border:1px solid var(--border); border-radius:8px; padding:11px 14px; font-weight:600; font-size:12.5px;">
        <input type="checkbox" ${i<3?"checked":""}> ${o}
      </label>`).join("");
    openModal("modalAddChild");
  };

  window.openConfigureIssue = function(){
    const configTree = document.getElementById("configureTree");
    configTree.innerHTML = "";
    MOCK.issueHierarchy.forEach(pg=>{
      const pRow = document.createElement("div");
      pRow.className = "issue-cat-row";
      pRow.style.paddingLeft = "10px";
      pRow.innerHTML = `<span class="issue-dot ${pg.dot}"></span><strong>${pg.parent.toUpperCase()}</strong>`;
      configTree.appendChild(pRow);
      pg.categories.forEach(cat=>{
        const cRow = document.createElement("div");
        cRow.className = "cat-item";
        cRow.style.marginLeft = "14px";
        cRow.style.cursor = "pointer";
        cRow.textContent = cat.name;
        cRow.addEventListener("click", ()=> selectConfigureCategory(pg, cat, cRow));
        configTree.appendChild(cRow);
      });
    });
    document.getElementById("editChildIssues").innerHTML = "";
    openModal("modalConfigure");
  };

  function selectConfigureCategory(parentGroup, cat, rowEl){
    document.querySelectorAll("#configureTree .cat-item").forEach(el=>el.classList.remove("active"));
    rowEl.classList.add("active");
    document.getElementById("editIssueName").value = cat.name;
    document.getElementById("editIssueParent").value = parentGroup.parent;
    document.getElementById("editChildIssues").innerHTML = cat.children.map(child=>`
      <div style="display:flex; gap:8px;">
        <input type="text" value="${child}" style="flex:1; border:1px solid var(--border); border-radius:7px; padding:9px 11px; font-size:12.5px; font-weight:600;">
        <button class="icon-btn ghost" onclick="this.parentElement.remove()">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
        </button>
      </div>`).join("");
  }
})();
