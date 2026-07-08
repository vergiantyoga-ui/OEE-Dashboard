/* =========================================================
   MOCK DATA — FRO OEE Dashboard
   All data below is static/sample data for front-end demo purposes only.
   No backend calls are made anywhere in this application.
   ========================================================= */

const MOCK = {
  line: {
    lineCode: "TUP01",
    plant: "Jatake-2",
    zona: "Zona A",
    shift: "SHIFT 1",
    shiftTime: "07:00:01 - 15:00:00",
    date: "Senin, 30 Maret 2026",
    running: true,
    splitLineActive: true,
    splitLineWith: "TUP05",
  },

  processOrder: {
    id: "#210000000212",
    batch: "LN15A",
    sku: "KAHF FACIAL WASH ACNE",
    material: "#4000000021",
    operators: ["FTRI", "ADQI", "YUAB", "FTRI", "JRWO", "GSTI", "INDH", "BR"],
    runRateSku: { target: 120, actual: 100, standard: 110 },
    runRateLine: { target: 80, actual: 100, standard: 60 },
    totalOutput: 135420,
    totalOutputReject: 10,
    totalMpq: 150000,
    qa: { sample: 35, released: 33, reject: 2 },
    elapse: { start: "07:15:00", remaining: "01:44:48", estFinish: "14:30:00" }
  },

  idw: {
    innerBox: { current: 0, target: 0 },
    kartonBox: { current: 95, target: 120 },
    pallet: { current: 8, target: 10 },
    outputIdw: 35420,
    outputOee: 36100,
    outputOeeReject: 10,
    gap: 680,
    gapPct: 2.13,
    totalMpq: 150000
  },

  shiftPerformance: {
    actualOutput: 35420,
    shiftCount: 2,
    outputTarget: 50000,
    outputPct: 70.8,
    shiftRunRateSku: { target: 114, actual: 102, standard: 110 },
    shiftRunRateLine: { target: 80, actual: 102, standard: 60 },
    oee: { value: 84.2, ava: 88.21, per: 91.47, qua: 95.16 },
    oeeToggleSku: true
  },

  oeeByMachine: [
    { machine: "LTF01", ava: 90.1, per: 92.5, qua: 96.0, oee: 79.9 },
    { machine: "LSP01", ava: 86.4, per: 90.2, qua: 94.5, oee: 73.6 },
    { machine: "LRP01", ava: 87.9, per: 91.8, qua: 95.8, oee: 77.3 },
  ],

  reject: {
    total: 35420,
    output: 35420,
    categories: [
      { key: "seal", label: "Reject Seal", total: 18, trend: [2,1,4,5,3,3,0,0,0] },
      { key: "netto", label: "Netto Kurang, Penyok", total: 7, trend: [1,1,2,1,1,1,0,0,0] },
      { key: "baret", label: "Baret, Bintik, Bercak", total: 11, trend: [2,1,3,2,1,2,0,0,0] },
      { key: "miring", label: "Miring", total: 4, trend: [0,1,1,0,1,1,0,0,0] },
    ],
    outputTrend: [2413,4605,7258,6605,3761,10778,0,0,0],
    hours: [7,8,9,10,11,12,13,14,15]
  },

  timeline: {
    rows: [
      { hour:"07:00", output:"6,120 pcs", scheduled:"51 min", segs:[
        {type:"run", w:62, label:"Normal Operation"},
        {type:"down", w:22, label:"Conveyor Jam"},
        {type:"run", w:16, label:""},
      ]},
      { hour:"08:00", output:"6,120 pcs", scheduled:"51 min", segs:[
        {type:"run", w:28, label:"", flag:"start"},
        {type:"minor", w:16, label:"Mat. Quality"},
        {type:"planned", w:16, label:"Changeover"},
        {type:"run", w:20, label:"", reject:true},
        {type:"down", w:20, label:"Packing Jam"},
      ]},
      { hour:"09:00", output:"6,120 pcs", scheduled:"51 min", segs:[
        {type:"run", w:100, label:"", reject:true},
      ]},
      { hour:"10:00", output:"4,890 pcs", scheduled:"48 min", segs:[
        {type:"run", w:72, label:""},
        {type:"down", w:28, label:"E-Stop"},
      ]},
      { hour:"11:00", output:"5,800 pcs", scheduled:"60 min", segs:[
        {type:"run", w:44, label:"Normal Operation"},
        {type:"speed", w:22, label:"Speed Loss"},
        {type:"run", w:34, label:""},
      ]},
      { hour:"12:00", output:"4,590 pcs", scheduled:"45 min", segs:[
        {type:"run", w:65, label:""},
      ]},
      { hour:"13:00", output:"-", scheduled:"-", segs:[] },
      { hour:"14:00", output:"-", scheduled:"-", segs:[] },
      { hour:"15:00", output:"-", scheduled:"-", segs:[] },
    ],
    tooltipSample: {
      finishedGoods: "Kahf Facial Wash Acnederm 60 ML (4000000021)",
      batch: "LN15A",
      time: "10:15",
      output: "40 pcs (80 pcs)",
      totalOutput: "2451 pcs (8 pcs)"
    }
  },

  downtimeCategories: [
    { name: "Breakdown", reasons: ["Conveyor Breakdown","Motor Failure","Sensor Failure","E-Stop Actuated"] },
    { name: "Planned Down Time", reasons: ["Briefing","Cleaning","Break"] },
    { name: "Unscheduled", reasons: ["Waiting Material","Waiting Operator"] },
    { name: "Set Up", reasons: ["Changeover SKU","Tooling Adjustment"] },
    { name: "Unutilized", reasons: ["No Order","Line Idle"] },
  ],
  downtimeMachines: ["LTF01","LSP01","-"],
  downtimeCauseList: [
    { reason:"Conveyor Breakdown", time:"10:46 AM - 10:50 AM", machine:"LTF01" },
    { reason:"Sensor Failure", time:"10:50 AM - 11:00 AM", machine:"LSP01" },
  ],

  rejectCategories: [
    { name: "Quality", reasons: ["Color Mismatch","Label Defect"] },
    { name: "Process", reasons: ["Scratch on Surface","Dent / Deformation","Incomplete Assembly"] },
    { name: "Material", reasons: ["Raw Material Defect"] },
    { name: "Handling", reasons: ["Drop Damage"] },
    { name: "Environment", reasons: ["Humidity Damage"] },
  ],
  rejectMachines: ["LTF01","LRP01","-"],
  rejectCauseList: [
    { reason:"Scratch on Surface", qty:"140 pcs", machine:"LTF01" },
    { reason:"Color Mismatch", qty:"140 pcs", machine:"LRP01" },
  ],

  uncommented: [
    { range:"10:30 AM - 10:36 AM", duration:"6 min" },
    { range:"09:12 AM - 09:15 AM", duration:"3 min" },
    { range:"08:45 AM - 08:55 AM", duration:"10 min" },
  ],
  plannedClassified: [
    { range:"07:05 AM - 07:20 AM", duration:"15 min", reason:"Conveyor Breakdown" },
    { range:"11:40 AM - 11:46 AM", duration:"6 min", reason:"Sensor Adjustment" },
  ],

  assetHierarchy: {
    label: "Semisolid Plant", count: 1800, children: [
      { label:"Upstream", count:700, children:[
        { label:"Upstream Zona A", count:0 },
        { label:"Upstream Zona B", count:100 },
      ]},
      { label:"Downstream", count:700, children:[
        { label:"Downstream Zona A", count:700, children:[
          { label:"BTP 03", count:100, seq:"SEQ", selected:true, children:[
            { label:"SBF 03", count:100 },
            { label:"Hologram", count:100 },
            { label:"LRP 01", count:100 },
          ]},
          { label:"LIP 04", count:100, seq:"OR", children:[
            { label:"LTF 01", count:100 },
            { label:"LTF 02", count:100 },
            { label:"LTF 03", count:100 },
          ]},
        ]},
        { label:"Downstream Zona B", count:700, children:[
          { label:"LIP 01", count:100, seq:"SEQ", children:[
            { label:"LTF 01", count:100 },
            { label:"LRP 01", count:100 },
          ]},
          { label:"LIP 02", count:100, seq:"OR", children:[
            { label:"LTF 02", count:100 },
          ]},
        ]},
      ]},
    ]
  },
  assetConfig: {
    name: "BTP 03", operation: "SEQ", weightage: 100,
    childProcesses: [
      { machine:"SBF 03 (BTP 03)", stdRunRate:120, weightage:100 },
      { machine:"Hologram (BTP 03)", stdRunRate:110, weightage:100 },
      { machine:"LRP 01 (BTP 03)", stdRunRate:95, weightage:100 },
    ],
    representative: "SBF 03 (BTP 03)"
  },

  fgRunRate: [
    { po:"210000001234", line:"TUP08", mesin:"LRP01", matNo:"4000023102", matDesc:"KHF Facial Wash", runSku:75, runLine:70, runMesin:70, tbi:"1 Hour", obi:"1,000 pcs" },
    { po:"210000001235", line:"TUP08", mesin:"LTF08", matNo:"4000023102", matDesc:"KHF Facial Wash", runSku:80, runLine:80, runMesin:80, tbi:"1 Hour", obi:"1,000 pcs" },
    { po:"210000001235", line:"TUP08", mesin:"LCM02", matNo:"4000023102", matDesc:"KHF Facial Wash", runSku:80, runLine:80, runMesin:80, tbi:"1 Hour", obi:"1,000 pcs" },
    { po:"210000004321", line:"BOP01", mesin:"LBF01", matNo:"4000044441", matDesc:"Wardah Shampoo", runSku:65, runLine:50, runMesin:50, tbi:"2 Hours", obi:"500 pcs" },
    { po:"210000004321", line:"BOP01", mesin:"HGM01", matNo:"4000044441", matDesc:"Wardah Shampoo", runSku:65, runLine:50, runMesin:50, tbi:"2 Hours", obi:"500 pcs" },
    { po:"210000005678", line:"TUP10", mesin:"LTF10", matNo:"4000055551", matDesc:"Wardah UV Shield", runSku:78, runLine:100, runMesin:100, tbi:"1 Hour", obi:"1,500 pcs" },
    { po:"210000005678", line:"TUP10", mesin:"LRP10", matNo:"4000055551", matDesc:"Wardah UV Shield", runSku:78, runLine:100, runMesin:100, tbi:"1 Hour", obi:"1,500 pcs" },
    { po:"210000006789", line:"BOP03", mesin:"LBF03", matNo:"4000066661", matDesc:"Wardah Lip Cream", runSku:62, runLine:60, runMesin:60, tbi:"2 Hours", obi:"500 pcs" },
    { po:"210000007777", line:"TUP09", mesin:"LTF09", matNo:"4000077771", matDesc:"Emina Sun Battle", runSku:80, runLine:120, runMesin:120, tbi:"1 Hour", obi:"1,500 pcs" },
  ],

  issueHierarchy: [
    { parent:"Loading", dot:"dot-loading", categories:[
      { name:"Planned Down Time", children:["Briefing","HelloTime","Break"] }
    ]},
    { parent:"Availability", dot:"dot-availability", categories:[
      { name:"Breakdown", children:["UU - Downtime Idle Packaging","UU - Downtime Idle Bulk","UU - Downtime Idle Operator","UU - Downtime Performa Packaging"] },
      { name:"Setup / Changeover", children:["Changeover SKU","Tooling Adjustment"] },
    ]},
    { parent:"Performance", dot:"dot-performance", categories:[
      { name:"Minor Stops", children:["Sensor Adjustment"] }
    ]},
    { parent:"Quality", dot:"dot-quality", categories:[
      { name:"Rejects", children:["Reject Seal"] }
    ]},
  ],

  shiftCategories: [
    {
      id:"cat1", name:"Shift Type 1 (Normal Operation)", code:"CAT-NORM-01", isDefault:true, lastModified:"Oct 24, 2023",
      shifts:[
        { name:"Shift 1", color:"var(--red-600)", start:"07:00:01", finish:"15:00:00" },
        { name:"Shift 2", color:"var(--yellow-500)", start:"15:00:01", finish:"23:00:00" },
        { name:"Shift 3", color:"var(--ink-300)", start:"23:00:01", finish:"07:00:00" },
      ]
    },
    {
      id:"cat2", name:"Shift Type 2 (Peak Production)", code:"CAT-PEAK-02", isDefault:false, lastModified:"Feb 02, 2025",
      shifts:[
        { name:"Shift 1", color:"var(--red-600)", start:"06:00:00", finish:"14:00:00" },
      ]
    }
  ]
};

// Minimal in-memory app state (no backend, no browser storage)
const STATE = {
  currentRole: "operator", // operator | leader | sectionhead
};
