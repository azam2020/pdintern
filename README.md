# Physical Design Intern Handbook

A comprehensive, beginner-friendly yet technically complete static website covering everything an **ASIC Physical Design (PD) Intern** needs to know—ready to host for free on **GitHub Pages**.

## What's Covered

- **Big Picture & Role Overview:** Where PD fits in RTL-to-GDSII, the PPA Triangle, PD sub-teams, 12-week internship roadmap, and senior engineer debugging habits.
- **VLSI & Silicon Physics:** CMOS, Multi-Vt (`ULVT/LVT/SVT/HVT`), Elmore wire delay, Dynamic vs Static Leakage power, Latch-up, Antenna Effect, Crosstalk/SI, Electromigration, IR Drop, and FinFET/GAA.
- **All Input & Output Files:** Gate Netlist (`.v`), `.sdc`, `.upf`, `.scandef`, Tech & Cell `.lef`, `.lib` (NLDM/CCS/LVF), `.def`, `.spef`, `.gds/.oas`, and MMMC/PVT corners.
- **Interactive Flow Explorer:** Visual chip SVG diagrams + inputs/outputs/checks/pitfalls for all 7 stages (Sanity → Floorplan → Power Plan → Placement → CTS → Routing & SI → Signoff).
- **Interactive Calculators:**
  - Floorplan Area, Effective StdCell Utilization & Macro Channel Width Calculator
  - Live Setup & Hold STA Calculator + Dynamic Timing Waveform SVG
- **EDA Tools, Tcl & Scripting:** Synopsys vs Cadence vs Siemens vs Open-Source tool map, `foreach_in_collection` Tcl snippets, SDC template, ECO recipes, and Linux log parsing.
- **Interview Prep & Readiness:** 28+ categorized PD interview Q&As, 10-question interactive self-test quiz, searchable 55+ term glossary, and persistent browser checklist.

## Host on GitHub Pages (2 Minutes)

1. Create a new **Public** repository on GitHub (e.g., `pd-internship-guide`).
2. Upload all files inside `pd-internship-guide/` (`index.html`, `styles.css`, `data.js`, `app.js`, `README.md`) to the repository root.
3. Open **Settings → Pages** → **Deploy from a branch** → select `main` and `/ (root)` → **Save**.
4. Your site will be live at `https://<your-username>.github.io/pd-internship-guide/`.
