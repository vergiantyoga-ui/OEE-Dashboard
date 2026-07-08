/* =========================================================
   Shift Management (A7) logic
   ========================================================= */
(function(){
  const main = buildShell("shift", "sectionhead");
  buildTopbar(main, { showSplit:false, actions:false });
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  let editingCategoryId = null;
  let targetCategoryIdForShift = null;

  function timeToPct(t){
    const [h,m] = t.split(":").map(Number);
    return ((h*60+m) / (24*60)) * 100;
  }

  function render(){
    const wrap = document.getElementById("categoriesWrap");
    wrap.innerHTML = "";
    MOCK.shiftCategories.forEach(cat=>{
      const catEl = document.createElement("div");
      catEl.className = "shift-category" + (cat.isDefault ? " default" : "");
      catEl.innerHTML = `
        <div class="shift-category-head">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4 4h7v7H4V4Zm9 0h7v4h-7V4Zm0 7h7v9h-7v-9ZM4 14h7v6H4v-6Z" stroke="var(--navy-900)" stroke-width="2"/></svg>
          <h3>${cat.name.toUpperCase()} ${cat.isDefault ? '<span class="chip red">Default</span>' : ""}</h3>
          <div class="grow"></div>
          ${!cat.isDefault ? `<button class="btn btn-outline btn-sm" style="border-color:var(--red-500); color:var(--red-600);" onclick="setDefaultCategory('${cat.id}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="m5 13 4 4L19 7" stroke="currentColor" stroke-width="2.4"/></svg> Set as Default</button>` : ""}
          <button class="btn btn-outline btn-sm" onclick="openEditCategory('${cat.id}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="m16.5 3.5 4 4L8 20l-5 1 1-5Z" stroke="currentColor" stroke-width="2"/></svg> Edit Category</button>
          <button class="btn btn-red btn-sm" onclick="openAddShift('${cat.id}')">+ Add Shift</button>
        </div>
        <div class="shift-body" id="shiftBody-${cat.id}"></div>
      `;
      wrap.appendChild(catEl);

      const shiftBody = catEl.querySelector(`#shiftBody-${cat.id}`);
      cat.shifts.forEach((s, idx)=>{
        const card = document.createElement("div");
        card.className = "shift-card";
        card.innerHTML = `
          <div class="top">
            <span class="name"><span class="shift-color-dot" style="background:${s.color};"></span>${s.name}</span>
            <span class="actions">
              <button class="icon-btn ghost" onclick="editShift('${cat.id}',${idx})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="m16.5 3.5 4 4L8 20l-5 1 1-5Z" stroke="currentColor" stroke-width="2"/></svg>
              </button>
              <button class="icon-btn ghost" onclick="deleteShift('${cat.id}',${idx})">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              </button>
            </span>
          </div>
          <div class="kv-row" style="padding:5px 0;"><span class="k">Start</span><span class="v">${s.start}</span></div>
          <div class="kv-row" style="padding:5px 0;"><span class="k">Finish</span><span class="v">${s.finish}</span></div>
        `;
        shiftBody.appendChild(card);
      });
      const dashed = document.createElement("div");
      dashed.className = "dashed-tile";
      dashed.innerHTML = `<span>&bull;&bull;&bull;</span><span>Manage additional shifts for this category</span>`;
      shiftBody.appendChild(dashed);
    });
  }
  render();

  window.setDefaultCategory = function(id){
    MOCK.shiftCategories.forEach(c=> c.isDefault = (c.id === id));
    render();
    toast("Default shift category updated. Dashboard OEE will follow this schedule.");
  };

  window.deleteShift = function(catId, idx){
    const cat = MOCK.shiftCategories.find(c=>c.id===catId);
    if(confirm(`Delete ${cat.shifts[idx].name} from ${cat.name}?`)){
      cat.shifts.splice(idx,1);
      render();
      toast("Shift deleted.");
    }
  };

  window.editShift = function(catId, idx){
    const cat = MOCK.shiftCategories.find(c=>c.id===catId);
    const s = cat.shifts[idx];
    targetCategoryIdForShift = catId;
    document.getElementById("shiftModalTitle").textContent = "Edit Shift";
    document.getElementById("shiftTargetCategory").textContent = cat.name;
    document.getElementById("shiftNameInput").value = s.name;
    document.getElementById("shiftStartInput").value = s.start.slice(0,5);
    document.getElementById("shiftFinishInput").value = s.finish.slice(0,5);
    updateShiftPreview();
    openModal("modalShift");
  };

  window.openAddShift = function(catId){
    const cat = MOCK.shiftCategories.find(c=>c.id===catId);
    targetCategoryIdForShift = catId;
    document.getElementById("shiftModalTitle").textContent = "Add New Shift";
    document.getElementById("shiftTargetCategory").textContent = cat.name;
    document.getElementById("shiftNameInput").value = "";
    document.getElementById("shiftStartInput").value = "08:00";
    document.getElementById("shiftFinishInput").value = "16:00";
    updateShiftPreview();
    openModal("modalShift");
  };

  function updateShiftPreview(){
    const start = document.getElementById("shiftStartInput").value || "00:00";
    const finish = document.getElementById("shiftFinishInput").value || "00:00";
    const p1 = timeToPct(start), p2 = timeToPct(finish);
    const fill = document.getElementById("shiftRangeFill");
    if(p2 >= p1){
      fill.style.left = p1 + "%"; fill.style.width = (p2-p1) + "%";
    } else {
      fill.style.left = "0%"; fill.style.width = p2 + "%";
    }
  }
  document.getElementById("shiftStartInput").addEventListener("input", updateShiftPreview);
  document.getElementById("shiftFinishInput").addEventListener("input", updateShiftPreview);

  window.submitShift = function(){
    const name = document.getElementById("shiftNameInput").value.trim() || "New Shift";
    const start = document.getElementById("shiftStartInput").value + ":00";
    const finish = document.getElementById("shiftFinishInput").value + ":00";
    const cat = MOCK.shiftCategories.find(c=>c.id===targetCategoryIdForShift);
    const palette = ["var(--red-600)","var(--yellow-500)","var(--blue-600)","var(--purple-600)","var(--green-600)"];
    cat.shifts.push({ name, start, finish, color: palette[cat.shifts.length % palette.length] });
    closeModal("modalShift");
    render();
    toast(`${name} added to ${cat.name}.`);
  };

  window.openRegisterCategory = function(){
    editingCategoryId = null;
    document.getElementById("categoryModalTitle").textContent = "Register New Category";
    document.getElementById("categoryDescInput").value = "";
    document.getElementById("categoryMetaBlock").style.display = "none";
    document.getElementById("categorySubmitBtn").textContent = "Register";
    openModal("modalCategory");
  };

  window.openEditCategory = function(id){
    const cat = MOCK.shiftCategories.find(c=>c.id===id);
    editingCategoryId = id;
    document.getElementById("categoryModalTitle").textContent = "Edit Category";
    document.getElementById("categoryDescInput").value = cat.name.replace(/^Shift Type \d+ \(|\)$/g,"");
    document.getElementById("categoryMetaBlock").style.display = "grid";
    document.getElementById("categoryCode").textContent = cat.code;
    document.getElementById("categoryModified").textContent = cat.lastModified;
    document.getElementById("categorySubmitBtn").textContent = "Update";
    openModal("modalCategory");
  };

  window.submitCategory = function(){
    const desc = document.getElementById("categoryDescInput").value.trim() || "Untitled Category";
    if(editingCategoryId){
      const cat = MOCK.shiftCategories.find(c=>c.id===editingCategoryId);
      cat.name = `Shift Type (${desc})`;
      toast("Category updated.");
    } else {
      MOCK.shiftCategories.push({
        id:"cat"+Date.now(), name:`Shift Type (${desc})`, code:"CAT-NEW-0"+(MOCK.shiftCategories.length+1),
        isDefault:false, lastModified: new Date().toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"}), shifts:[]
      });
      toast("New shift category registered.");
    }
    closeModal("modalCategory");
    render();
  };
})();
