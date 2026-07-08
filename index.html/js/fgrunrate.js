/* =========================================================
   Historical Master Data Run Rate FG (A1.E)
   ========================================================= */
(function(){
  const main = buildShell("fgrunrate", "leader");
  buildTopbar(main, { showSplit:false, actions:false });
  const body = document.getElementById("pageBody");
  main.appendChild(body);

  function renderRows(rows){
    document.getElementById("fgTableBody").innerHTML = rows.map(r=>`
      <tr>
        <td class="link">${r.po}</td>
        <td>${r.line}</td>
        <td>${r.mesin}</td>
        <td>${r.matNo}</td>
        <td class="strong">${r.matDesc}</td>
        <td class="strong">${r.runSku}</td>
        <td class="strong">${r.runLine}</td>
        <td class="strong">${r.runMesin}</td>
        <td>${r.tbi}</td>
        <td>${r.obi}</td>
      </tr>`).join("");
  }
  renderRows(MOCK.fgRunRate);

  document.getElementById("skuSearch").addEventListener("input",(e)=>{
    const q = e.target.value.toLowerCase();
    renderRows(MOCK.fgRunRate.filter(r =>
      r.matNo.toLowerCase().includes(q) || r.matDesc.toLowerCase().includes(q)
    ));
  });
})();
