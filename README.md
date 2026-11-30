<div align="center">
<img src="assets/walk-mark.svg" width="120" alt="Wal.K mark">

# Wal.K — LIBER FOOTWEAR LAB

**Parametric · Printable · Wearable**  
Open footwear system for everyday, skate and urban use

<img src="assets/walk-hero.svg" width="100%" alt="Wal.K product design hero">

</div>

Wal.K is an open modular footwear experiment by LIBER. It explores customizable sneaker silhouettes, skate-inspired proportions, soft sculptural forms, and a signature triple ornament.

---

## Four initial Wal.K prefabs

<table><tr><td width="50%"><img src="assets/prefab-chatgpt-low-lace.svg" width="100%"><h3>P1 — ChatGPT Low Lace</h3><p>Low collar · Conventional lacing</p></td><td width="50%"><img src="assets/prefab-chatgpt-high-lace.svg" width="100%"><h3>P2 — ChatGPT High Lace</h3><p>High collar · Conventional lacing</p></td></tr><tr><td width="50%"><img src="assets/prefab-niki-low-stretch.svg" width="100%"><h3>P3 — Niki Low Stretch</h3><p>Low collar · Elastic bridge</p></td><td width="50%"><img src="assets/prefab-niki-high-stretch.svg" width="100%"><h3>P4 — Niki High Stretch</h3><p>High collar · Elastic bridge</p></td></tr></table>

*Visual concept illustrations—not finished production models or photo-real renders.*

## Design System
<img src="assets/design-system-exploded.svg" width="100%" alt="Exploded Wal.K footwear system">
Upper · structural shell/reinforcement · midsole lattice · outsole/grip study. Modular interfaces are a research target and not validated for skating or wear.

## Perforation Library
<img src="assets/perforation-library.svg" width="100%" alt="Six perforation patterns">
A1 Micro · A2 Gradient · A3 Hex · B1 Cellular · B2 Organic · B3 Lattice. CAD controls: perforation toggle, diameter, pitch, and future zone controls. Patterns require material-specific strength, fatigue, cleanability, snag, tear, and vendor-rule validation.

## Material Matrix
<img src="assets/material-matrix.svg" width="100%" alt="Materials research matrix">
TPU (FDM/SLS) flexible upper · PA12 (SLS/MJF) durable shell · elastic resin detail studies · silicone systems cushioning research · glass/carbon-filled reinforcement studies. Craftcloud's current quote listings must be checked for each geometry and process; listings do not establish wearable suitability.

## Wal.K Creator
<img src="assets/creator-preview.svg" width="100%" alt="Creator app mockup">
Configure prefab → sizing reference → perforation → material profile → CAD generation → STL export. Current starter uses Python + OpenSCAD. Run `python app/walk_creator.py` or use the Windows launcher. STEP/3MF and slicer-specific profiles remain roadmap items.

## Get started
```bash
python -m walk_creator
```
See [CAD](cad/), [Creator](app/), and [materials research](docs/MATERIALS_AND_TESTING.md).

## Research boundaries
No fit, traction, flex-fatigue, impact, moisture, skin-contact, or chemical-safety validation is claimed. Encapsulation does not prove detoxification; residuals, leaching, emissions, and degradation require independent assessment.

**MIT License · Open design research · LIBER Creative**
