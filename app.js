/* ==========================================================================
   Physical Design Intern Handbook — Interactive Application Logic
   ========================================================================== */

(function () {
  const DATA = window.PD_DATA;

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const sunIcon = document.getElementById("sunIcon");
  const moonIcon = document.getElementById("moonIcon");

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("pd_theme", theme);
    if (theme === "light") {
      sunIcon.classList.add("hidden");
      moonIcon.classList.remove("hidden");
    } else {
      sunIcon.classList.remove("hidden");
      moonIcon.classList.add("hidden");
    }
  }

  applyTheme(localStorage.getItem("pd_theme") || "dark");
  themeToggle.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  /* ------------------------------------------------------------------------
     2. Mobile Sidebar & Scroll Spy
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.add("hidden");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    overlay.classList.toggle("hidden", !isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  overlay.addEventListener("click", closeSidebar);
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 860) closeSidebar();
    });
  });

  const sections = Array.from(document.querySelectorAll("main .section"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((l) => {
            l.classList.toggle("active", l.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-25% 0px -65% 0px" }
  );
  sections.forEach((sec) => observer.observe(sec));

  /* ------------------------------------------------------------------------
     3. Input Files Grid & Filtering
     ------------------------------------------------------------------------ */
  const filesGrid = document.getElementById("filesGrid");
  const filePills = document.querySelectorAll("#fileFilterPills .pill");

  function renderFiles(filter = "all") {
    const list = filter === "all" ? DATA.files : DATA.files.filter((f) => f.category === filter);
    filesGrid.innerHTML = list
      .map(
        (f) => `
      <article class="info-card">
        <div class="card-header-row">
          <span class="badge badge-cyan">${f.badge}</span>
          <code style="margin-left:0.4rem;">${f.ext}</code>
        </div>
        <h4>${f.title}</h4>
        <p>${f.desc}</p>
        <p class="muted-note" style="margin-top:0.55rem;"><strong>If wrong:</strong> ${f.breaks}</p>
      </article>`
      )
      .join("");
  }

  filePills.forEach((btn) => {
    btn.addEventListener("click", () => {
      filePills.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderFiles(btn.dataset.filter);
    });
  });
  renderFiles();

  /* ------------------------------------------------------------------------
     4. Interactive RTL-to-GDSII Flow Explorer + Dynamic Chip SVGs
     ------------------------------------------------------------------------ */
  const flowStepper = document.getElementById("flowStepper");
  const flowVisualTitle = document.getElementById("flowVisualTitle");
  const flowSvgContainer = document.getElementById("flowSvgContainer");
  const flowVisualLegend = document.getElementById("flowVisualLegend");
  const flowDetailsContainer = document.getElementById("flowDetailsContainer");

  function buildStageSvg(stageId) {
    const baseDie = `<rect x="16" y="16" width="248" height="208" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>`;
    const coreBox = `<rect x="34" y="34" width="212" height="172" fill="#131e33" stroke="#475569" stroke-dasharray="4 3"/>`;

    const macros = `
      <rect x="40" y="40" width="52" height="68" rx="3" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="66" y="77" fill="#bae6fd" font-size="9" text-anchor="middle" font-family="monospace">SRAM_0</text>
      <rect x="188" y="40" width="52" height="68" rx="3" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="214" y="77" fill="#bae6fd" font-size="9" text-anchor="middle" font-family="monospace">SRAM_1</text>
    `;

    const ioPins = `
      <rect x="70" y="11" width="10" height="7" fill="#fbbf24"/>
      <rect x="115" y="11" width="10" height="7" fill="#fbbf24"/>
      <rect x="160" y="11" width="10" height="7" fill="#fbbf24"/>
      <rect x="200" y="11" width="10" height="7" fill="#fbbf24"/>
      <rect x="11" y="130" width="7" height="10" fill="#fbbf24"/>
      <rect x="11" y="165" width="7" height="10" fill="#fbbf24"/>
    `;

    if (stageId === "sanity") {
      return {
        legend: [
          ["#38bdf8", "Netlist & Constraints"],
          ["#34d399", "Verified Checks"],
          ["#fbbf24", "Library Models"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Sanity Check Diagram">
          <rect x="16" y="20" width="105" height="44" rx="6" fill="#1e293b" stroke="#38bdf8"/>
          <text x="68" y="46" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="monospace">.v + .sdc + .upf</text>
          <rect x="159" y="20" width="105" height="44" rx="6" fill="#1e293b" stroke="#fbbf24"/>
          <text x="211" y="46" fill="#fde68a" font-size="11" text-anchor="middle" font-family="monospace">.lef + .lib + RC</text>
          <path d="M68 64 L140 100 M211 64 L140 100" stroke="#64748b" stroke-width="2"/>
          <rect x="55" y="100" width="170" height="58" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
          <text x="140" y="124" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="middle">check_design &amp; check_timing</text>
          <text x="140" y="143" fill="#d1fae5" font-size="9.5" text-anchor="middle">0 Unconstrained • 0 Blackboxes</text>
          <path d="M140 158 L140 185" stroke="#34d399" stroke-width="2"/>
          <rect x="75" y="185" width="130" height="34" rx="6" fill="#172554" stroke="#38bdf8"/>
          <text x="140" y="206" fill="#e0f2fe" font-size="11" text-anchor="middle">Clean Baseline DB</text>
        </svg>`
      };
    }

    if (stageId === "floorplan") {
      return {
        legend: [
          ["#38bdf8", "SRAM Macros + Halo"],
          ["#fbbf24", "IO Pins"],
          ["#64748b", "StdCell Core Rows"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Floorplan Layout">
          ${baseDie}
          ${coreBox}
          <rect x="36" y="36" width="60" height="76" fill="none" stroke="#f43f5e" stroke-dasharray="3 2"/>
          <rect x="184" y="36" width="60" height="76" fill="none" stroke="#f43f5e" stroke-dasharray="3 2"/>
          ${macros}
          ${ioPins}
          <line x1="40" y1="130" x2="240" y2="130" stroke="#334155" stroke-width="1"/>
          <line x1="40" y1="150" x2="240" y2="150" stroke="#334155" stroke-width="1"/>
          <line x1="40" y1="170" x2="240" y2="170" stroke="#334155" stroke-width="1"/>
          <line x1="40" y1="190" x2="240" y2="190" stroke="#334155" stroke-width="1"/>
          <text x="140" y="164" fill="#94a3b8" font-size="10" text-anchor="middle">Open Central StdCell Area</text>
          <text x="140" y="75" fill="#f43f5e" font-size="8.5" text-anchor="middle">Channel</text>
        </svg>`
      };
    }

    if (stageId === "power") {
      return {
        legend: [
          ["#fbbf24", "VDD Ring & Stripes"],
          ["#38bdf8", "VSS Ring & Stripes"],
          ["#a78bfa", "Via Stacks"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Power Grid Layout">
          ${baseDie}
          ${coreBox}
          ${macros}
          <rect x="24" y="24" width="232" height="192" fill="none" stroke="#fbbf24" stroke-width="3"/>
          <rect x="29" y="29" width="222" height="182" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="80" y1="24" x2="80" y2="216" stroke="#fbbf24" stroke-width="2.5"/>
          <line x1="140" y1="24" x2="140" y2="216" stroke="#fbbf24" stroke-width="2.5"/>
          <line x1="200" y1="24" x2="200" y2="216" stroke="#fbbf24" stroke-width="2.5"/>
          <line x1="24" y1="125" x2="256" y2="125" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="24" y1="170" x2="256" y2="170" stroke="#38bdf8" stroke-width="2.5"/>
          <circle cx="80" cy="125" r="3.5" fill="#a78bfa"/>
          <circle cx="140" cy="125" r="3.5" fill="#a78bfa"/>
          <circle cx="200" cy="125" r="3.5" fill="#a78bfa"/>
          <circle cx="80" cy="170" r="3.5" fill="#a78bfa"/>
          <circle cx="140" cy="170" r="3.5" fill="#a78bfa"/>
          <circle cx="200" cy="170" r="3.5" fill="#a78bfa"/>
        </svg>`
      };
    }

    if (stageId === "place") {
      return {
        legend: [
          ["#34d399", "Standard Cells"],
          ["#f43f5e", "Critical Timing Path"],
          ["#38bdf8", "Macros"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Placement Layout">
          ${baseDie}
          ${coreBox}
          ${macros}
          ${ioPins}
          <g fill="#34d399" opacity="0.85">
            <rect x="102" y="48" width="18" height="14" rx="1"/>
            <rect x="124" y="48" width="24" height="14" rx="1"/>
            <rect x="154" y="48" width="20" height="14" rx="1"/>
            <rect x="102" y="72" width="22" height="14" rx="1"/>
            <rect x="130" y="72" width="16" height="14" rx="1"/>
            <rect x="152" y="72" width="24" height="14" rx="1"/>
            <rect x="44" y="122" width="26" height="14" rx="1"/>
            <rect x="76" y="122" width="18" height="14" rx="1"/>
            <rect x="102" y="122" width="28" height="14" rx="1"/>
            <rect x="138" y="122" width="22" height="14" rx="1"/>
            <rect x="168" y="122" width="30" height="14" rx="1"/>
            <rect x="206" y="122" width="28" height="14" rx="1"/>
            <rect x="48" y="150" width="22" height="14" rx="1"/>
            <rect x="78" y="150" width="32" height="14" rx="1"/>
            <rect x="118" y="150" width="20" height="14" rx="1"/>
            <rect x="148" y="150" width="28" height="14" rx="1"/>
            <rect x="184" y="150" width="24" height="14" rx="1"/>
            <rect x="60" y="178" width="30" height="14" rx="1"/>
            <rect x="100" y="178" width="26" height="14" rx="1"/>
            <rect x="136" y="178" width="34" height="14" rx="1"/>
            <rect x="180" y="178" width="26" height="14" rx="1"/>
          </g>
          <path d="M92 80 L111 55 L136 79 L152 129 L196 157" fill="none" stroke="#f43f5e" stroke-width="2" stroke-dasharray="4 2"/>
        </svg>`
      };
    }

    if (stageId === "cts") {
      return {
        legend: [
          ["#38bdf8", "Balanced Clock Tree (H-Tree)"],
          ["#fbbf24", "Clock Buffers / ICGs"],
          ["#34d399", "Sync Flops"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Clock Tree Synthesis Layout">
          ${baseDie}
          ${coreBox}
          ${macros}
          <circle cx="140" cy="18" r="5" fill="#fbbf24"/>
          <path d="M140 23 L140 120 M140 120 L75 120 M140 120 L205 120
                   M75 120 L75 165 M205 120 L205 165
                   M75 165 L50 165 M75 165 L100 165
                   M205 165 L180 165 M205 165 L230 165"
                fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="133" y="65" width="14" height="10" rx="2" fill="#fbbf24"/>
          <rect x="98" y="115" width="12" height="10" rx="2" fill="#fbbf24"/>
          <rect x="170" y="115" width="12" height="10" rx="2" fill="#fbbf24"/>
          <rect x="44" y="160" width="12" height="12" fill="#34d399"/>
          <rect x="94" y="160" width="12" height="12" fill="#34d399"/>
          <rect x="174" y="160" width="12" height="12" fill="#34d399"/>
          <rect x="224" y="160" width="12" height="12" fill="#34d399"/>
          <text x="140" y="198" fill="#bae6fd" font-size="9.5" text-anchor="middle">Equal Path Length -> Near-Zero Skew</text>
        </svg>`
      };
    }

    if (stageId === "route") {
      return {
        legend: [
          ["#38bdf8", "Horizontal Metal (M2/M4)"],
          ["#a78bfa", "Vertical Metal (M3/M5)"],
          ["#34d399", "Redundant Vias"]
        ],
        svg: `<svg viewBox="0 0 280 240" aria-label="Detailed Routing Layout">
          ${baseDie}
          ${coreBox}
          ${macros}
          <g stroke-width="2" fill="none">
            <path d="M92 60 H130 V135 H188" stroke="#38bdf8"/>
            <path d="M92 85 H118 V165 H215 V108" stroke="#a78bfa"/>
            <path d="M55 108 V188 H160 V145 H188" stroke="#38bdf8"/>
            <path d="M140 20 V115 H165 V188" stroke="#fbbf24"/>
            <path d="M75 140 H230" stroke="#a78bfa"/>
          </g>
          <circle cx="130" cy="60" r="2.5" fill="#34d399"/>
          <circle cx="130" cy="135" r="2.5" fill="#34d399"/>
          <circle cx="118" cy="165" r="2.5" fill="#34d399"/>
          <circle cx="160" cy="188" r="2.5" fill="#34d399"/>
          <circle cx="165" cy="115" r="2.5" fill="#34d399"/>
        </svg>`
      };
    }

    // signoff
    return {
      legend: [
        ["#34d399", "DRC / LVS / STA Clean"],
        ["#fbbf24", "Dummy Metal Fill"],
        ["#38bdf8", "Final GDSII"]
      ],
      svg: `<svg viewBox="0 0 280 240" aria-label="Signoff and Tape-out">
        ${baseDie}
        ${coreBox}
        ${macros}
        <g fill="#fbbf24" opacity="0.35">
          <rect x="106" y="45" width="8" height="8"/><rect x="120" y="45" width="8" height="8"/><rect x="134" y="45" width="8" height="8"/>
          <rect x="106" y="60" width="8" height="8"/><rect x="120" y="60" width="8" height="8"/><rect x="134" y="60" width="8" height="8"/>
          <rect x="48" y="130" width="8" height="8"/><rect x="62" y="130" width="8" height="8"/><rect x="76" y="130" width="8" height="8"/>
          <rect x="200" y="130" width="8" height="8"/><rect x="214" y="130" width="8" height="8"/><rect x="228" y="130" width="8" height="8"/>
        </g>
        <rect x="52" y="148" width="176" height="48" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
        <text x="140" y="169" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="middle">TAPE-OUT READY (GDSII)</text>
        <text x="140" y="185" fill="#d1fae5" font-size="9" text-anchor="middle">STA ✓  DRC ✓  LVS ✓  IR/EM ✓  LEC ✓</text>
      </svg>`
    };
  }

  function renderFlowStage(stageId) {
    const stage = DATA.flowStages.find((s) => s.id === stageId) || DATA.flowStages[0];
    document.querySelectorAll(".flow-step-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.stage === stage.id);
    });

    flowVisualTitle.textContent = `${stage.idx}. ${stage.name} — Visual Layout`;
    const visual = buildStageSvg(stage.id);
    flowSvgContainer.innerHTML = visual.svg;
    flowVisualLegend.innerHTML = visual.legend
      .map(
        ([color, label]) =>
          `<span class="legend-item"><span class="legend-swatch" style="background:${color}"></span>${label}</span>`
      )
      .join("");

    flowDetailsContainer.innerHTML = `
      <span class="badge badge-cyan">Stage ${stage.idx} of 07</span>
      <h3 style="margin:0.45rem 0 0.45rem;">${stage.title}</h3>
      <p style="margin-top:0;">${stage.summary}</p>
      <div class="flow-io-grid">
        <div class="flow-mini-box">
          <strong>Key Inputs</strong>
          <ul class="clean-list">${stage.inputs.map((i) => `<li>${i}</li>`).join("")}</ul>
        </div>
        <div class="flow-mini-box">
          <strong>Key Outputs</strong>
          <ul class="clean-list">${stage.outputs.map((o) => `<li>${o}</li>`).join("")}</ul>
        </div>
      </div>
      <strong>Signoff Checklist for This Stage</strong>
      <ul class="clean-list">${stage.checks.map((c) => `<li>${c}</li>`).join("")}</ul>
      <div class="callout callout-warn" style="margin-top:0.85rem; margin-bottom:0;">
        <strong>Classic Pitfall:</strong> ${stage.pitfall}
      </div>
    `;
  }

  flowStepper.innerHTML = DATA.flowStages
    .map(
      (s) => `
    <button class="flow-step-btn" data-stage="${s.id}" role="tab">
      <span class="step-idx">${s.idx}</span>
      <span class="step-name">${s.name}</span>
    </button>`
    )
    .join("");

  flowStepper.addEventListener("click", (e) => {
    const btn = e.target.closest(".flow-step-btn");
    if (btn) renderFlowStage(btn.dataset.stage);
  });
  renderFlowStage("sanity");

  /* ------------------------------------------------------------------------
     5. Floorplan Area, Utilization & Macro Channel Calculator
     ------------------------------------------------------------------------ */
  const fpIds = [
    "calcStdArea",
    "calcMacroArea",
    "calcUtil",
    "calcAspect",
    "calcChannelPins",
    "calcPitch",
    "calcLayers"
  ];

  function updateFloorplanCalc() {
    const stdArea = Number(document.getElementById("calcStdArea").value);
    const macroArea = Number(document.getElementById("calcMacroArea").value);
    const utilPct = Number(document.getElementById("calcUtil").value);
    const aspect = Number(document.getElementById("calcAspect").value);
    const pins = Number(document.getElementById("calcChannelPins").value);
    const pitch = Number(document.getElementById("calcPitch").value);
    const layers = Number(document.getElementById("calcLayers").value);

    document.getElementById("valStdArea").textContent = stdArea.toLocaleString();
    document.getElementById("valMacroArea").textContent = macroArea.toLocaleString();
    document.getElementById("valUtil").textContent = `${utilPct}%`;
    document.getElementById("valAspect").textContent = aspect.toFixed(1);
    document.getElementById("valChannelPins").textContent = pins;
    document.getElementById("valPitch").textContent = pitch.toFixed(2);
    document.getElementById("valLayers").textContent = layers;

    const totalCellArea = stdArea + macroArea;
    const coreArea = totalCellArea / (utilPct / 100);
    const width = Math.sqrt(coreArea / aspect);
    const height = width * aspect;

    const nonMacroArea = coreArea - macroArea;
    const effStdUtil = nonMacroArea > 0 ? (stdArea / nonMacroArea) * 100 : 999;

    // Add ~20% margin for PG stripes / halos inside channel
    const minChannel = ((pins * pitch) / layers) * 1.2;

    document.getElementById("outCoreArea").textContent = `${Math.round(coreArea).toLocaleString()} µm²`;
    document.getElementById("outCoreDims").textContent = `${Math.round(width)} × ${Math.round(height)} µm`;
    document.getElementById("outStdUtil").textContent =
      nonMacroArea > 0 ? `${effStdUtil.toFixed(1)}%` : "Overflow!";
    document.getElementById("outChannelWidth").textContent = `${minChannel.toFixed(2)} µm`;

    const adviceEl = document.getElementById("floorplanAdvice");
    if (nonMacroArea <= 0 || effStdUtil > 82) {
      adviceEl.className = "callout callout-fail";
      adviceEl.innerHTML =
        `<strong>High Congestion Risk!</strong> Even if overall utilization says ${utilPct}%, macros occupy fixed space—pushing standard-cell density in the remaining area to <strong>${effStdUtil.toFixed(1)}%</strong>. Lower target utilization so effective stdcell density stays around 55–72%.`;
    } else if (effStdUtil < 48) {
      adviceEl.className = "callout callout-warn";
      adviceEl.innerHTML =
        `<strong>Very Sparse Floorplan:</strong> Stdcell density is ${effStdUtil.toFixed(1)}%. Very easy to route, though die area cost and long-wire delays might be higher than necessary.`;
    } else {
      adviceEl.className = "callout callout-pass";
      adviceEl.innerHTML =
        `<strong>Healthy Starting Floorplan!</strong> Stdcell density (${effStdUtil.toFixed(1)}%) leaves comfortable headroom (~${(100 - effStdUtil).toFixed(0)}%) for CTS buffers, hold/setup optimization, and well-taps. Keep macro channels at least <strong>${minChannel.toFixed(1)} µm</strong> wide (includes 20% PG margin).`;
    }
  }

  fpIds.forEach((id) => document.getElementById(id).addEventListener("input", updateFloorplanCalc));
  updateFloorplanCalc();

  /* ------------------------------------------------------------------------
     6. Live Setup & Hold STA Calculator + Waveform Diagram
     ------------------------------------------------------------------------ */
  const staIds = ["staPeriod", "staLaunch", "staCapture", "staTcq", "staComb", "staSetup", "staHold", "staUncert"];

  function updateStaCalc() {
    const T = Number(document.getElementById("staPeriod").value);
    const Tl = Number(document.getElementById("staLaunch").value);
    const Tc = Number(document.getElementById("staCapture").value);
    const Tcq = Number(document.getElementById("staTcq").value);
    const Tcomb = Number(document.getElementById("staComb").value);
    const Tsu = Number(document.getElementById("staSetup").value);
    const Th = Number(document.getElementById("staHold").value);
    const U = Number(document.getElementById("staUncert").value);

    const freqMHz = 1000 / T;
    document.getElementById("valStaPeriod").textContent = `${T.toFixed(2)} ns (${freqMHz.toFixed(0)} MHz)`;
    document.getElementById("valStaLaunch").textContent = `${Tl.toFixed(2)} ns`;
    document.getElementById("valStaCapture").textContent = `${Tc.toFixed(2)} ns`;
    document.getElementById("valStaTcq").textContent = `${Tcq.toFixed(2)} ns`;
    document.getElementById("valStaComb").textContent = `${Tcomb.toFixed(2)} ns`;
    document.getElementById("valStaLib").textContent = `${Tsu.toFixed(2)} / ${Th.toFixed(2)} ns`;
    document.getElementById("valStaUncert").textContent = `${U.toFixed(2)} ns`;

    const arrival = Tl + Tcq + Tcomb;
    const setupReq = T + Tc - Tsu - U;
    const setupSlack = setupReq - arrival;

    const holdReq = Tc + Th + U;
    const holdSlack = arrival - holdReq;

    const skew = Tc - Tl;
    const minPeriod = Math.max(0.1, arrival - Tc + Tsu + U);
    const fmax = 1000 / minPeriod;

    const setupTile = document.getElementById("tileSetupSlack");
    const holdTile = document.getElementById("tileHoldSlack");

    document.getElementById("outSetupSlack").textContent =
      `${setupSlack >= 0 ? "+" : ""}${setupSlack.toFixed(2)} ns (${setupSlack >= 0 ? "MET" : "VIOLATED"})`;
    setupTile.className = `metric-tile ${setupSlack >= 0 ? "pass" : "fail"}`;

    document.getElementById("outHoldSlack").textContent =
      `${holdSlack >= 0 ? "+" : ""}${holdSlack.toFixed(2)} ns (${holdSlack >= 0 ? "MET" : "VIOLATED"})`;
    holdTile.className = `metric-tile ${holdSlack >= 0 ? "pass" : "fail"}`;

    document.getElementById("outSkew").textContent = `${skew >= 0 ? "+" : ""}${skew.toFixed(2)} ns`;
    document.getElementById("outFmax").textContent = `${fmax.toFixed(1)} MHz`;

    // Build dynamic SVG timeline
    const maxTime = Math.max(T + Tc + 0.5, arrival + 0.4, 2.5);
    const mapX = (t) => 65 + (t / maxTime) * 355;

    const x0 = mapX(0);
    const xTl = mapX(Tl);
    const xArr = mapX(arrival);
    const xTcap0 = mapX(Tc);
    const xHoldEnd = mapX(holdReq);
    const xTcap1 = mapX(T + Tc);
    const xSetupStart = mapX(setupReq);

    document.getElementById("staWaveformSvg").innerHTML = `
      <svg viewBox="0 0 440 165" aria-label="Setup and Hold Timing Waveform">
        <!-- Time axis -->
        <line x1="65" y1="142" x2="425" y2="142" stroke="#475569" stroke-width="1"/>
        <text x="${x0}" y="156" fill="#94a3b8" font-size="9" text-anchor="middle">0ns</text>
        <text x="${mapX(T)}" y="156" fill="#94a3b8" font-size="9" text-anchor="middle">Tclk (${T.toFixed(2)})</text>

        <!-- Launch Clock -->
        <text x="8" y="34" fill="#cbd5e1" font-size="9.5" font-family="monospace">CLK_FF1</text>
        <polyline points="65,40 ${xTl},40 ${xTl},20 ${mapX(Tl + T / 2)},20 ${mapX(Tl + T / 2)},40 ${mapX(Tl + T)},40 ${mapX(Tl + T)},20 425,20"
                  fill="none" stroke="#38bdf8" stroke-width="2"/>
        <text x="${xTl}" y="14" fill="#7dd3fc" font-size="8" text-anchor="middle">Launch ${Tl.toFixed(2)}</text>

        <!-- Data at FF2 D-pin -->
        <text x="8" y="76" fill="#cbd5e1" font-size="9.5" font-family="monospace">FF2.D</text>
        <rect x="65" y="60" width="${Math.max(4, xArr - 65)}" height="22" fill="#1e293b" stroke="#64748b"/>
        <rect x="${xArr}" y="60" width="${Math.max(6, 425 - xArr)}" height="22"
              fill="${setupSlack >= 0 && holdSlack >= 0 ? '#064e3b' : '#4c0519'}"
              stroke="${setupSlack >= 0 && holdSlack >= 0 ? '#34d399' : '#fb7185'}"/>
        <text x="${xArr}" y="95" fill="#fde68a" font-size="8.5" text-anchor="middle">Arrival ${arrival.toFixed(2)}ns</text>

        <!-- Capture Clock -->
        <text x="8" y="120" fill="#cbd5e1" font-size="9.5" font-family="monospace">CLK_FF2</text>
        <polyline points="65,126 ${xTcap0},126 ${xTcap0},106 ${mapX(Tc + T / 2)},106 ${mapX(Tc + T / 2)},126 ${xTcap1},126 ${xTcap1},106 425,106"
                  fill="none" stroke="#a78bfa" stroke-width="2"/>

        <!-- Hold Forbidden Zone (Tc .. holdReq) -->
        <rect x="${xTcap0}" y="58" width="${Math.max(2, xHoldEnd - xTcap0)}" height="26" fill="rgba(251,191,36,0.35)" stroke="#fbbf24" stroke-dasharray="2 2"/>
        <!-- Setup Forbidden Zone (setupReq .. T+Tc) -->
        <rect x="${xSetupStart}" y="58" width="${Math.max(2, xTcap1 - xSetupStart)}" height="26" fill="rgba(244,63,94,0.35)" stroke="#fb7185" stroke-dasharray="2 2"/>
      </svg>
    `;

    const diag = document.getElementById("staDiagnostic");
    if (setupSlack < 0 && holdSlack < 0) {
      diag.className = "callout callout-fail";
      diag.innerHTML = `<strong>Both Setup &amp; Hold Violated!</strong> Your combinational delay cannot satisfy both requirements simultaneously—usually caused by excessive clock uncertainty or bad skew. Reduce uncertainty/skew or inspect SDC timing exceptions.`;
    } else if (setupSlack < 0) {
      diag.className = "callout callout-fail";
      diag.innerHTML = `<strong>Setup Failed by ${Math.abs(setupSlack).toFixed(2)} ns!</strong> Data arrives too late (${arrival.toFixed(2)} ns &gt; required ${setupReq.toFixed(2)} ns). <em>How to fix:</em> Swap gates to LVT/ULVT, upsize weak drivers, buffer long wires, or push capture latency later (useful skew).`;
    } else if (holdSlack < 0) {
      diag.className = "callout callout-fail";
      diag.innerHTML = `<strong>Hold Failed by ${Math.abs(holdSlack).toFixed(2)} ns!</strong> New data races into FF2 too fast (${arrival.toFixed(2)} ns &lt; required ${holdReq.toFixed(2)} ns), corrupting the previous bit! Note that changing Clock Period will NOT fix this. <em>How to fix:</em> Insert HVT delay buffers or downsize fast cells on the data path.`;
    } else {
      diag.className = "callout callout-pass";
      diag.innerHTML = `<strong>Timing Clean!</strong> Data arrives cleanly after the Hold window (${holdReq.toFixed(2)} ns) and safely before the Setup window (${setupReq.toFixed(2)} ns).`;
    }
  }

  staIds.forEach((id) => document.getElementById(id).addEventListener("input", updateStaCalc));
  updateStaCalc();

  /* ------------------------------------------------------------------------
     7. Code Tabs & Copy Buttons
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".code-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".code-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".code-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeEl = document.getElementById(btn.dataset.copy);
      try {
        await navigator.clipboard.writeText(codeEl.textContent);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = orig), 1400);
      } catch {
        btn.textContent = "Select & Ctrl+C";
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Interview Q&A Bank + Interactive Quiz Mode
     ------------------------------------------------------------------------ */
  const qaList = document.getElementById("qaList");
  const qaPills = document.querySelectorAll("#qaFilterPills .pill");
  const qaContainer = document.getElementById("qaContainer");
  const quizContainer = document.getElementById("quizContainer");
  const btnModeQA = document.getElementById("btnModeQA");
  const btnModeQuiz = document.getElementById("btnModeQuiz");

  function renderQA(topic = "all") {
    const items = topic === "all" ? DATA.interviewQA : DATA.interviewQA.filter((q) => q.topic === topic);
    qaList.innerHTML = items
      .map(
        (item, idx) => `
      <details class="qa-item" ${idx === 0 ? "open" : ""}>
        <summary>
          <span><span class="badge badge-cyan" style="margin-right:0.5rem;">${item.level}</span><strong>${item.q}</strong></span>
        </summary>
        <div class="detail-body"><p>${item.a}</p></div>
      </details>`
      )
      .join("");
  }

  qaPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      qaPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      renderQA(pill.dataset.topic);
    });
  });
  renderQA();

  btnModeQA.addEventListener("click", () => {
    btnModeQA.classList.add("active");
    btnModeQuiz.classList.remove("active");
    qaContainer.classList.remove("hidden");
    quizContainer.classList.add("hidden");
  });

  btnModeQuiz.addEventListener("click", () => {
    btnModeQuiz.classList.add("active");
    btnModeQA.classList.remove("active");
    qaContainer.classList.add("hidden");
    quizContainer.classList.remove("hidden");
    renderQuizQuestion();
  });

  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;
  const quizCard = document.getElementById("quizCard");

  function renderQuizQuestion() {
    if (quizIdx >= DATA.quiz.length) {
      const pct = Math.round((quizScore / DATA.quiz.length) * 100);
      quizCard.innerHTML = `
        <span class="badge ${pct >= 80 ? "badge-emerald" : "badge-amber"}">Quiz Complete</span>
        <h3 style="margin-top:0.6rem;">You scored ${quizScore} / ${DATA.quiz.length} (${pct}%)</h3>
        <p>${pct >= 80 ? "Awesome! You have a rock-solid grasp of Physical Design fundamentals." : "Good effort! Review the highlighted explanations in the sections above and try again."}</p>
        <button class="btn btn-primary" id="restartQuizBtn">Retake Quiz</button>
      `;
      document.getElementById("restartQuizBtn").addEventListener("click", () => {
        quizIdx = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuizQuestion();
      });
      return;
    }

    const item = DATA.quiz[quizIdx];
    quizAnswered = false;
    quizCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="badge badge-cyan">Question ${quizIdx + 1} of ${DATA.quiz.length}</span>
        <span class="muted-note">Score: ${quizScore}</span>
      </div>
      <h3 style="margin:0.8rem 0 0.4rem;">${item.q}</h3>
      <div class="quiz-options">
        ${item.opts.map((opt, i) => `<button class="quiz-opt" data-opt="${i}">${opt}</button>`).join("")}
      </div>
      <div id="quizFeedback" class="hidden"></div>
      <div style="margin-top:1rem;">
        <button id="nextQuizBtn" class="btn btn-primary hidden">${quizIdx === DATA.quiz.length - 1 ? "See Final Score" : "Next Question →"}</button>
      </div>
    `;

    const opts = quizCard.querySelectorAll(".quiz-opt");
    opts.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.dataset.opt);
        if (chosen === item.ans) quizScore++;

        opts.forEach((o, i) => {
          o.disabled = true;
          if (i === item.ans) o.classList.add("correct");
          else if (i === chosen) o.classList.add("wrong");
        });

        const fb = document.getElementById("quizFeedback");
        fb.className = `callout ${chosen === item.ans ? "callout-pass" : "callout-fail"}`;
        fb.innerHTML = `<strong>${chosen === item.ans ? "Correct!" : "Not quite."}</strong> ${item.exp}`;
        document.getElementById("nextQuizBtn").classList.remove("hidden");
      });
    });

    document.getElementById("nextQuizBtn").addEventListener("click", () => {
      quizIdx++;
      renderQuizQuestion();
    });
  }

  /* ------------------------------------------------------------------------
     9. Glossary & Persistent Checklist
     ------------------------------------------------------------------------ */
  const glossaryList = document.getElementById("glossaryList");
  const glossarySearch = document.getElementById("glossarySearch");

  function renderGlossary(query = "") {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? DATA.glossary
      : DATA.glossary.filter(([term, def]) => term.toLowerCase().includes(q) || def.toLowerCase().includes(q));
    glossaryList.innerHTML = filtered.length
      ? filtered.map(([t, d]) => `<div class="glossary-entry"><strong>${t}</strong> — ${d}</div>`).join("")
      : `<div class="muted-note">No matching glossary terms.</div>`;
  }

  glossarySearch.addEventListener("input", (e) => renderGlossary(e.target.value));
  renderGlossary();

  const checklistItemsEl = document.getElementById("checklistItems");
  const checklistFill = document.getElementById("checklistFill");
  const checklistStatus = document.getElementById("checklistStatus");
  const headerProgressText = document.getElementById("headerProgressText");
  const STORAGE_KEY = "pd_intern_checklist_v1";

  let checkedMap = {};
  try {
    checkedMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    checkedMap = {};
  }

  function renderChecklist() {
    let doneCount = 0;
    checklistItemsEl.innerHTML = DATA.checklist
      .map((text, i) => {
        const isDone = Boolean(checkedMap[i]);
        if (isDone) doneCount++;
        return `
        <label class="check-row ${isDone ? "done" : ""}">
          <input type="checkbox" data-idx="${i}" ${isDone ? "checked" : ""} />
          <span>${text}</span>
        </label>`;
      })
      .join("");

    const pct = Math.round((doneCount / DATA.checklist.length) * 100);
    checklistFill.style.width = `${pct}%`;
    checklistStatus.textContent = `${doneCount} of ${DATA.checklist.length} milestones completed (${pct}%)`;
    headerProgressText.textContent = `${pct}% Ready`;
  }

  checklistItemsEl.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      checkedMap[e.target.dataset.idx] = e.target.checked;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
      renderChecklist();
    }
  });

  document.getElementById("resetChecklistBtn").addEventListener("click", () => {
    checkedMap = {};
    localStorage.removeItem(STORAGE_KEY);
    renderChecklist();
  });
  renderChecklist();

  /* ------------------------------------------------------------------------
     10. Global Instant Search (Press '/' to focus)
     ------------------------------------------------------------------------ */
  const globalSearch = document.getElementById("globalSearch");
  const searchResults = document.getElementById("searchResults");

  const searchIndex = [
    ...DATA.files.map((f) => ({
      title: `${f.ext} — ${f.title}`,
      desc: f.desc,
      target: "#files",
      tag: "File"
    })),
    ...DATA.flowStages.map((s) => ({
      title: `Stage ${s.idx}: ${s.name}`,
      desc: s.summary,
      target: "#flow-explorer",
      stageId: s.id,
      tag: "Flow"
    })),
    ...DATA.interviewQA.map((q) => ({
      title: q.q,
      desc: q.a,
      target: "#interview-prep",
      tag: "Interview"
    })),
    ...DATA.glossary.map(([term, def]) => ({
      title: term,
      desc: def,
      target: "#glossary",
      glossaryTerm: term,
      tag: "Glossary"
    }))
  ];

  globalSearch.addEventListener("input", () => {
    const q = globalSearch.value.trim().toLowerCase();
    if (q.length < 2) {
      searchResults.classList.add("hidden");
      return;
    }

    const matches = searchIndex
      .filter((item) => item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q))
      .slice(0, 8);

    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-item"><div class="search-item-title">No results for "${globalSearch.value}"</div></div>`;
    } else {
      searchResults.innerHTML = matches
        .map(
          (m, i) => `
        <button class="search-item" data-match="${i}">
          <div class="search-item-title">
            <span>${m.title}</span>
            <span class="badge badge-cyan">${m.tag}</span>
          </div>
          <div class="search-item-desc">${m.desc.slice(0, 110)}...</div>
        </button>`
        )
        .join("");
      searchResults._matches = matches;
    }
    searchResults.classList.remove("hidden");
  });

  searchResults.addEventListener("click", (e) => {
    const btn = e.target.closest(".search-item");
    if (!btn || !searchResults._matches) return;
    const item = searchResults._matches[Number(btn.dataset.match)];
    searchResults.classList.add("hidden");
    globalSearch.value = "";

    if (item.stageId) renderFlowStage(item.stageId);
    if (item.glossaryTerm) {
      glossarySearch.value = item.glossaryTerm;
      renderGlossary(item.glossaryTerm);
    }
    const targetEl = document.querySelector(item.target);
    if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".topbar-search")) searchResults.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      globalSearch.focus();
    }
    if (e.key === "Escape") searchResults.classList.add("hidden");
  });
})();
