/* =========================================================
   Reject Dashboard (A4 — 7 Segments) logic
   ========================================================= */
(function(){
  const main = buildShell("reject");
  buildTopbar(main, { showSplit:false, actions:false });
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  const R = MOCK.reject;

  const kpiList = document.getElementById("kpiList");
  kpiList.innerHTML = `
    <div class="reject-kpi-card total">
      <div class="lbl">Output</div>
      <div class="val">${fmt(R.output)}</div>
    </div>
    ${R.categories.map(c=>`
      <div class="reject-kpi-card issue">
        <div class="lbl">${c.label}</div>
        <div class="val">${c.total}</div>
      </div>`).join("")}
  `;

  const trendList = document.getElementById("trendList");
  function trendCard(label, values, hours, color){
    const max = Math.max(...values, 1);
    const bars = values.map((v,i)=>{
      const h = v === 0 ? 2 : Math.max(6, (v/max)*76);
      return `
        <div class="trend-bar-col">
          <span class="n">${v || ""}</span>
          <div class="bar" style="height:${h}px; background:${v===0 ? 'var(--ink-100)' : color};"></div>
          <span class="hr">${String(hours[i]).padStart(2,"0")}</span>
        </div>`;
    }).join("");
    return `<div class="trend-card"><div class="lbl">${label}</div><div class="trend-bars">${bars}</div></div>`;
  }

  let html = trendCard("Output", R.outputTrend, R.hours, "var(--blue-600)");
  R.categories.forEach(c=>{
    html += trendCard(c.label, c.trend, R.hours, "var(--red-600)");
  });
  trendList.innerHTML = html;
})();
