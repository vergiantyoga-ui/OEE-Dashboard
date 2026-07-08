/* =========================================================
   Bullet chart renderer
   Used for Output OEE, Run Rate (A2.2 / A2.3) across pages.
   status: 'green' | 'yellow' | 'red' — controls the fill color
   ========================================================= */
function renderBullet(el, {label, target, actual, standard, remainTarget, status, unit}){
  const max = Math.max(target, actual, standard, remainTarget||0) * 1.15;
  const pctFill = Math.min(100, (actual/max)*100);
  const pctTarget = Math.min(100, (target/max)*100);
  const pctStandard = Math.min(100, (standard/max)*100);

  const colors = {
    green: "var(--green-600)",
    yellow: "var(--yellow-500)",
    red: "var(--red-600)"
  };
  const fillColor = colors[status] || "var(--navy-900)";

  el.innerHTML = `
    <div class="bullet-top">
      <span class="label">${label}</span>
      <span class="target">Target <b>${fmt(target)}</b>${unit?` ${unit}`:""}</span>
    </div>
    <div class="bullet-values">
      <span class="cur">${fmt(actual)}<span class="of"> / ${fmt(standard)} ${unit||""}</span></span>
      ${remainTarget!==undefined ? `<span class="metric-sub">Sisa target: <b>${fmt(remainTarget)}</b></span>` : ""}
    </div>
    <div class="bullet-track">
      <div class="bullet-fill" style="width:${pctFill}%; background:${fillColor};"></div>
      <div class="bullet-marker" style="left:${pctStandard}%;" title="Standard"></div>
    </div>
    <div class="bullet-scale"><span>Low</span><span>Optimal</span><span>High</span></div>
  `;
}

function statusFromCompare(actual, standard){
  if(actual === standard) return "green";
  if(actual > standard) return "yellow";
  return "red";
}
