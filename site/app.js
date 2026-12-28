(() => {
  // ---- Theme Toggle ----
  const root = document.documentElement;
  const saved = localStorage.getItem("pnas_site_theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));

  document.getElementById("themeBtn").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("pnas_site_theme", next);
  });

  // ---- Live GitHub Star Count (non-blocking) ----
  const starBadges = document.querySelectorAll("[data-star-count]");
  if (starBadges.length) {
    fetch("https://api.github.com/repos/mehuljain866/Pixel-NAS")
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d && typeof d.stargazers_count === "number") {
          const txt = d.stargazers_count.toLocaleString("en-US");
          starBadges.forEach(el => {
            el.textContent = txt;
            el.hidden = false;
          });
        }
      })
      .catch(() => {});
  }

  // ---- Interactive 6-Stage Pipeline ----
  const STAGES = [
    {
      num: "01", name: "Capture", mini: "Phone, Tablet, PC",
      title: "Capture on any daily device",
      desc: "Take photos, RAW shots, or 4K videos normally on your iPhone, Android phone, tablet, or laptop. Nothing on your primary camera roll changes.",
      specs: [["Supported", "iOS, Android, Windows, macOS"], ["Local risk", "Zero changes to originals"], ["Goal", "Temporary local scratchpad"]]
    },
    {
      num: "02", name: "Trigger", mini: "Geofence / Smart plug",
      title: "Power and wake automatically",
      desc: "Samsung Routines, Apple Shortcuts, or MacroDroid turn on the smart plug on home Wi-Fi or arrival, keeping the Pixel battery cycled between 20% and 80%.",
      specs: [["Battery cycle", "20% – 80% smart plug"], ["Charger", "5W (1A) trickle"], ["Unplugged buffer", "45.3+ hours"]]
    },
    {
      num: "03", name: "Resilio P2P", mini: "AES-128/256 E2E",
      title: "Encrypted peer-to-peer sync",
      desc: "Resilio Sync pulls new items directly into the Pixel node over local Wi-Fi or encrypted global relays using a Receive-Only folder secret, so node cleanups never delete source files.",
      specs: [["Encryption", "AES-128 / 256 E2E"], ["Folder mode", "Receive-Only"], ["Measured speed", "30–70 Mbps (150 peak)"]]
    },
    {
      num: "04", name: "Pixel Buffer", mini: "V4 SHA-256 ledger",
      title: "Integrity check and storage guard",
      desc: "The optional Termux V4 SQLite ledger waits for each file to stop changing before computing its SHA-256 checksum, while native fs.statfs guards against filling internal storage.",
      specs: [["Hash budget", "512 MiB / scan (5 min)"], ["Warning / Stop", "48 GiB / 55 GiB latch"], ["Deletion policy", "Never auto-deletes"]]
    },
    {
      num: "05", name: "Google Photos", mini: "Original* or Saver",
      title: "Legacy unlimited background upload",
      desc: "Google Photos detects new files in the buffer and uploads them automatically. Pixel 1 (2016) uses Original Quality; Pixel 2 through Pixel 5 upload at Storage Saver (16 MP / 1080p).",
      specs: [["Pixel 1 (2016)", "Original Quality"], ["Pixel 2–5", "16 MP / 1080p Saver"], ["Stable build", "v7.5 / 8.0 (Jan 2026)"]]
    },
    {
      num: "06", name: "Reclaim", mini: "Free space + notify",
      title: "Reclaim space after verification",
      desc: "Partner Sharing alerts your main phone once items appear in the cloud. After checking Google Photos on the web, tap Free Up Space on the Pixel and daily driver.",
      specs: [["Largest cleanup", "91.74 GB in one pass"], ["30-day quirk", "May keep recent items"], ["Safety rule", "3-2-1 master copies"]]
    }
  ];

  let activeStage = 0;
  let playing = true;
  const tabsEl = document.getElementById("stageTabs");
  const detailEl = document.getElementById("stageDetail");
  const toggleBtn = document.getElementById("pipeToggle");

  function renderPipeline() {
    tabsEl.innerHTML = STAGES.map((s, i) => `
      <button type="button" class="stage-tab ${i === activeStage ? "active" : i < activeStage ? "done" : ""}" data-i="${i}">
        <div class="snum">${s.num}</div>
        <div class="sname">${s.name}</div>
        <div class="smini">${s.mini}</div>
      </button>
    `).join("");

    const st = STAGES[activeStage];
    detailEl.innerHTML = `
      <div>
        <div class="sec-kicker" style="margin-bottom:4px">Stage ${st.num} of 06</div>
        <h3>${st.title}</h3>
        <p>${st.desc}</p>
      </div>
      <div class="spec-list">
        ${st.specs.map(([k, v]) => `<div class="spec-item"><span>${k}</span><code>${v}</code></div>`).join("")}
      </div>
    `;
    tabsEl.querySelectorAll(".stage-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        activeStage = Number(btn.dataset.i);
        playing = false;
        toggleBtn.textContent = "Play cycle";
        renderPipeline();
      });
    });
  }
  toggleBtn.addEventListener("click", () => {
    playing = !playing;
    toggleBtn.textContent = playing ? "Pause cycle" : "Play cycle";
  });
  renderPipeline();
  setInterval(() => {
    if (!playing) return;
    activeStage = (activeStage + 1) % STAGES.length;
    renderPipeline();
  }, 3600);

  // ---- Interactive Storage Watchdog Simulator ----
  let latched = false;
  const simSlider = document.getElementById("simSlider");
  const simGb = document.getElementById("simGb");
  const simFill = document.getElementById("simFill");
  const simPill = document.getElementById("simPill");
  const simState = document.getElementById("simState");
  const simLog = document.getElementById("simLog");
  const ackBtn = document.getElementById("ackBtn");

  function updateSim(val) {
    const gb = Number(val);
    simGb.textContent = gb.toFixed(1);
    simFill.style.width = `${Math.min(100, (gb / 64) * 100)}%`;

    if (gb >= 55) latched = true;

    if (latched) {
      if (gb < 50) {
        simFill.style.background = "var(--cobalt)";
        simPill.className = "pill blue";
        simState.textContent = "READY TO ACK";
        simLog.textContent = `Buffer dropped to ${gb.toFixed(1)} GiB (< 50 GiB). Latch stays active until you click "Acknowledge resume" and confirm Resilio restarted manually.`;
        ackBtn.disabled = false;
      } else {
        simFill.style.background = "var(--red)";
        simPill.className = "pill red";
        simState.textContent = "PAUSE LATCHED";
        simLog.textContent = `55 GiB hard guard tripped -> GET /webhook/stop-resilio (pause_requested). Resume blocked until usage drops below 50 GiB.`;
        ackBtn.disabled = true;
      }
    } else if (gb >= 48) {
      simFill.style.background = "var(--amber)";
      simPill.className = "pill amber";
      simState.textContent = "WARNING";
      simLog.textContent = `${gb.toFixed(1)} GiB crossed 48 GiB warning threshold. Free up space soon (remember Google Photos may retain items younger than 30 days).`;
      ackBtn.disabled = true;
    } else {
      simFill.style.background = "var(--emerald)";
      simPill.className = "pill green";
      simState.textContent = "HEALTHY";
      simLog.textContent = `Monitoring ${gb.toFixed(1)} / 64 GiB via native Node fs.statfs. Resilio Sync running normally; no auto-delete exists.`;
      ackBtn.disabled = true;
    }
  }
  simSlider.addEventListener("input", e => updateSim(e.target.value));
  document.querySelectorAll("[data-gb]").forEach(b => {
    b.addEventListener("click", () => {
      simSlider.value = b.dataset.gb;
      updateSim(b.dataset.gb);
    });
  });
  ackBtn.addEventListener("click", () => {
    if (Number(simSlider.value) < 50) {
      latched = false;
      updateSim(simSlider.value);
      simLog.textContent = "POST /api/storage-guard/acknowledge-resume -> latch cleared after manual restart confirmation.";
    }
  });
  updateSim(24);

  // ---- Interactive Cost Calculator ----
  let currency = "INR";
  let activePlan = { name: "Google One 2 TB", inr: 1300, usd: 15 };
  const yrSlider = document.getElementById("yrSlider");
  const yrLabel = document.getElementById("yrLabel");
  const planLbl = document.getElementById("planLbl");
  const planTotal = document.getElementById("planTotal");
  const planBar = document.getElementById("planBar");
  const pnasLbl = document.getElementById("pnasLbl");
  const savedBig = document.getElementById("savedBig");
  const curInr = document.getElementById("curInr");
  const curUsd = document.getElementById("curUsd");

  function updateCalc() {
    const yrs = Number(yrSlider.value);
    yrLabel.textContent = `${yrs} year${yrs === 1 ? "" : "s"}`;
    const mo = currency === "INR" ? activePlan.inr : activePlan.usd;
    const total = mo * 12 * yrs;
    const maxRef = (currency === "INR" ? 1300 : 12) * 12 * 15;
    const fmt = n => currency === "INR" ? `₹${n.toLocaleString("en-IN")}` : `$${n.toLocaleString("en-US")}`;
    planLbl.textContent = `${activePlan.name} (${fmt(mo)}/mo)`;
    planTotal.textContent = fmt(total);
    savedBig.textContent = fmt(total);
    pnasLbl.textContent = `${fmt(0)} / mo`;
    planBar.style.width = `${Math.max(4, Math.min(100, (total / maxRef) * 100))}%`;
  }
  curInr.addEventListener("click", () => { currency = "INR"; curInr.classList.add("active"); curUsd.classList.remove("active"); updateCalc(); });
  curUsd.addEventListener("click", () => { currency = "USD"; curUsd.classList.add("active"); curInr.classList.remove("active"); updateCalc(); });
  yrSlider.addEventListener("input", updateCalc);
  document.querySelectorAll("#planPills .chip-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#planPills .chip-btn").forEach(x => x.classList.remove("active"));
      btn.classList.add("active");
      activePlan = { name: btn.dataset.name, inr: Number(btn.dataset.inr), usd: Number(btn.dataset.usd) };
      updateCalc();
    });
  });
  updateCalc();

  // ---- Interactive 45.3h Benchmark SVG Chart ----
  const PTS = [
    { h: 0.0,   bat: 97, gb: 56.9, temp: "n/a",            note: "Mon, Aug 17: unplugged from 7.5W adapter" },
    { h: 8.5,   bat: 91, gb: 56.8, temp: "n/a",            note: "Overnight standby, Always-On Display (0.71%/hr)" },
    { h: 16.0,  bat: 79, gb: 57.7, temp: "n/a",            note: "Background P2P LAN sync and media ingestion" },
    { h: 23.7,  bat: 68, gb: 58.4, temp: "77°F (25°C)",    note: "24-hour milestone: 29% consumed in 1 day" },
    { h: 33.4,  bat: 49, gb: 58.4, temp: "67°F (19.4°C)",  note: "Room AC peak, lower battery temperature" },
    { h: 34.4,  bat: 45, gb: 23.1, temp: "n/a",            note: "Storage purged: 35.3 GB cleared via Free Up Space" },
    { h: 41.1,  bat: 37, gb: 23.2, temp: "n/a",            note: "Ambient sync baseline before heavy video burst" },
    { h: 43.75, bat: 12, gb: 29.8, temp: "n/a",            note: "6.57 GB (30-min 1080p) video burst, steep 25% drain" },
    { h: 45.3,  bat: 12, gb: 29.8, temp: "79°F (26.1°C)",  note: "15% Resilio safety cutoff halts sync (~6h left)" },
  ];
  const svg = document.getElementById("benchSvg");
  const X0 = 56, X1 = 856, Y0 = 26, Y1 = 232, HMAX = 45.3, GBMAX = 64;
  const sx = h => X0 + (h / HMAX) * (X1 - X0);
  const syB = b => Y1 - (b / 100) * (Y1 - Y0);
  const syG = g => Y1 - (g / GBMAX) * (Y1 - Y0);

  const bPts = PTS.map(p => `${sx(p.h).toFixed(1)},${syB(p.bat).toFixed(1)}`).join(" ");
  const gPts = PTS.map(p => `${sx(p.h).toFixed(1)},${syG(p.gb).toFixed(1)}`).join(" ");

  let htm = `<defs><linearGradient id="bgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb" stop-opacity="0.22"/><stop offset="1" stop-color="#2563eb" stop-opacity="0.01"/></linearGradient></defs>`;
  [100, 75, 50, 25, 0].forEach(pct => {
    const y = syB(pct);
    htm += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`;
    htm += `<text x="${X0 - 10}" y="${y + 4}" text-anchor="end" font-family="var(--mono)" font-size="11" fill="var(--muted)">${pct}%</text>`;
    const gb = Math.round((pct / 100) * GBMAX);
    htm += `<text x="${X1 + 10}" y="${y + 4}" font-family="var(--mono)" font-size="11" fill="var(--amber-txt)">${gb} GB</text>`;
  });
  [0, 10, 20, 30, 40, 45.3].forEach(hr => {
    htm += `<text x="${sx(hr)}" y="260" text-anchor="middle" font-family="var(--mono)" font-size="11" fill="var(--muted)">${hr}h</text>`;
  });
  htm += `<polygon points="${X0},${Y1} ${bPts} ${X1},${Y1}" fill="url(#bgA)"/>`;
  htm += `<polyline points="${gPts}" fill="none" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  htm += `<polyline points="${bPts}" fill="none" stroke="var(--cobalt)" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  PTS.forEach((p, idx) => {
    htm += `<circle class="bpt" data-idx="${idx}" cx="${sx(p.h).toFixed(1)}" cy="${syB(p.bat).toFixed(1)}" r="6" fill="var(--cobalt)" stroke="var(--surface)" stroke-width="2.2" style="cursor:pointer"/>`;
    htm += `<circle cx="${sx(p.h).toFixed(1)}" cy="${syG(p.gb).toFixed(1)}" r="4" fill="var(--amber)" stroke="var(--surface)" stroke-width="1.5"/>`;
  });
  svg.innerHTML = htm;

  const btLbl = document.getElementById("btLbl");
  const btVals = document.getElementById("btVals");
  function showPt(i) {
    const p = PTS[i];
    btLbl.textContent = `${p.h.toFixed(1)}h: ${p.note}`;
    btVals.textContent = `Battery: ${p.bat}%, Buffer: ${p.gb} GB, Temp: ${p.temp}`;
  }
  svg.querySelectorAll(".bpt").forEach(c => {
    const i = Number(c.dataset.idx);
    c.addEventListener("mouseenter", () => showPt(i));
    c.addEventListener("click", () => showPt(i));
  });
  showPt(0);

  // ---- Lightbox Gallery ----
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  document.querySelectorAll(".shot").forEach(s => {
    s.addEventListener("click", () => {
      lbImg.src = s.dataset.src;
      lbCap.textContent = s.dataset.cap;
      lb.classList.add("open");
    });
  });
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });

  // ---- Copy Install Command ----
  const copyBtn = document.getElementById("copyCmd");
  copyBtn.addEventListener("click", async () => {
    const txt = document.getElementById("installPre").textContent;
    try {
      await navigator.clipboard.writeText(txt);
      copyBtn.textContent = "Copied!";
      setTimeout(() => copyBtn.textContent = "Copy", 1800);
    } catch {
      copyBtn.textContent = "Select text";
    }
  });
})();
