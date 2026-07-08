/* =========================================================
   Dashboard KPI OEE (Page 1) logic
   ========================================================= */
(function(){
  const main = buildShell("dashboard");
  buildTopbar(main);
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  const PO = MOCK.processOrder;
  const IDW = MOCK.idw;
  const SP = MOCK.shiftPerformance;

  // Column 1
  document.getElementById("poBatch").textContent = "Batch " + PO.batch;
  document.getElementById("poId").textContent = PO.id;
  document.getElementById("poSku").textContent = "SKU: " + PO.sku;
  document.getElementById("poMaterial").textContent = "Material " + PO.material;
  document.getElementById("operatorChips").innerHTML = PO.operators.map(o=>`<span class="operator-chip">${o}</span>`).join("");

  renderBullet(document.getElementById("bulletSku"), {
    label:"Run Rate SKU", target:PO.runRateSku.target, actual:PO.runRateSku.actual, standard:PO.runRateSku.standard,
    status:statusFromCompare(PO.runRateSku.actual, PO.runRateSku.standard), unit:"pcs/min"
  });
  renderBullet(document.getElementById("bulletLine"), {
    label:"Run Rate Line", target:PO.runRateLine.target, actual:PO.runRateLine.actual, standard:PO.runRateLine.standard,
    status:statusFromCompare(PO.runRateLine.actual, PO.runRateLine.standard), unit:"pcs/min"
  });

  document.getElementById("totalOutput").innerHTML = `${fmt(PO.totalOutput)} <small>(${PO.totalOutputReject})</small>`;
  document.getElementById("totalOutputMpq").textContent = `/ ${fmt(PO.totalMpq)} total MPQ`;
  document.getElementById("totalOutputBar").style.width = Math.min(100,(PO.totalOutput/PO.totalMpq)*100) + "%";

  document.getElementById("qaSample").textContent = PO.qa.sample;
  document.getElementById("qaReleased").textContent = PO.qa.released;
  document.getElementById("qaReject").textContent = PO.qa.reject;
  document.getElementById("qaSample2").textContent = PO.qa.sample;
  document.getElementById("qaReleased2").textContent = PO.qa.released;
  document.getElementById("qaReject2").textContent = PO.qa.reject;

  document.getElementById("elStart").textContent = PO.elapse.start;
  document.getElementById("elRemaining").textContent = PO.elapse.remaining;
  document.getElementById("elFinish").textContent = PO.elapse.estFinish;

  // Column 2 — IDW
  renderBullet(document.getElementById("idwInner"), {
    label:"Inner Box", target:IDW.innerBox.target, actual:IDW.innerBox.current, standard:IDW.innerBox.target,
    status:"green", unit:""
  });
  renderBullet(document.getElementById("idwKarton"), {
    label:"Karton Box", target:IDW.kartonBox.target, actual:IDW.kartonBox.current, standard:IDW.kartonBox.target,
    status: IDW.kartonBox.current >= IDW.kartonBox.target ? "green":"yellow", unit:""
  });
  renderBullet(document.getElementById("idwPallet"), {
    label:"Pallet", target:IDW.pallet.target, actual:IDW.pallet.current, standard:IDW.pallet.target,
    status: IDW.pallet.current >= IDW.pallet.target ? "green":"yellow", unit:""
  });

  document.getElementById("outputIdw").textContent = fmt(IDW.outputIdw);
  document.getElementById("outputOee").innerHTML = `${fmt(IDW.outputOee)} <span style="color:var(--ink-500); font-size:11px;">(${IDW.outputOeeReject})</span>`;
  document.getElementById("gapVal").textContent = `${fmt(IDW.gap)} (${IDW.gapPct}%)`;
  document.getElementById("totalMpqVal").textContent = `${fmt(IDW.totalMpq)} pcs`;

  // Column 3 — Shift performance
  document.getElementById("shiftOutput").innerHTML = `${fmt(SP.actualOutput)} <small>(${SP.shiftCount})</small>`;
  document.getElementById("shiftOutputTarget").textContent = `${fmt(SP.actualOutput)} / ${fmt(SP.outputTarget)} · ${SP.outputPct}%`;
  document.getElementById("shiftOutputBar").style.width = SP.outputPct + "%";

  renderBullet(document.getElementById("shiftBulletSku"), {
    label:"Shift Run Rate SKU", target:SP.shiftRunRateSku.target, actual:SP.shiftRunRateSku.actual, standard:SP.shiftRunRateSku.standard,
    status:statusFromCompare(SP.shiftRunRateSku.actual, SP.shiftRunRateSku.standard), unit:"pcs/min"
  });
  renderBullet(document.getElementById("shiftBulletLine"), {
    label:"Shift Run Rate Line", target:SP.shiftRunRateLine.target, actual:SP.shiftRunRateLine.actual, standard:SP.shiftRunRateLine.standard,
    status:statusFromCompare(SP.shiftRunRateLine.actual, SP.shiftRunRateLine.standard), unit:"pcs/min"
  });

  document.getElementById("oeeValue").textContent = SP.oee.value + "%";
  document.getElementById("oeeDonut").style.setProperty("--p", SP.oee.value + "%");
  document.getElementById("avaVal").textContent = SP.oee.ava + "%";
  document.getElementById("perVal").textContent = SP.oee.per + "%";
  document.getElementById("quaVal").textContent = SP.oee.qua + "%";
  document.getElementById("avaBar").style.width = SP.oee.ava + "%";
  document.getElementById("perBar").style.width = SP.oee.per + "%";
  document.getElementById("quaBar").style.width = SP.oee.qua + "%";

  // OEE detail modal content
  document.getElementById("oeeDetailBody").innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Machine</th><th>Availability</th><th>Performance</th><th>Quality</th><th>OEE</th></tr></thead>
        <tbody>
          ${MOCK.oeeByMachine.map(m=>`
            <tr>
              <td class="strong">${m.machine}</td>
              <td>${m.ava}%</td><td>${m.per}%</td><td>${m.qua}%</td>
              <td class="strong">${m.oee}%</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;

  window.toggleOeeMode = function(){
    const t = document.getElementById("oeeToggle");
    t.classList.toggle("active");
    document.getElementById("toggleLabel").textContent = t.classList.contains("active") ? "SKU-ON" : "MACHINE-ON";
    toast(t.classList.contains("active") ? "OEE now calculated using Standard Run Rate SKU." : "OEE now calculated using Standard Run Rate mesin.");
  };

  window.confirmDeleteCount = function(){
    if(confirm("Delete the last innerbox/kartonbox count entry? This action cannot be undone.")){
      toast("Last count entry deleted.");
    }
  };

  window.submitQa = function(result){
    closeModal("modalQa");
    toast(result === "reject" ? "Sample #35 marked as Reject." : "Sample #35 marked as Released.");
  };

  // Simulate the QA inspection alert appearing after output threshold, per A2.7
  setTimeout(()=> openModal("modalQa"), 1400);
})();
