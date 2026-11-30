<div align="center">

# Wal.K
### LIBER FOOTWEAR LAB

**PARAMETRIC · PRINTABLE · WEARABLE**

<img src="assets/walk-hero.svg" alt="Wal.K concept presentation" width="100%">

**Open modular footwear research for everyday, skate and urban use.**

</div>

Wal.K explores a customizable shoe platform with skate-inspired proportions, bubbly sculptural form, material-flexible components and the signature triple ornament.

---

## Four initial prefabs

### P1 — ChatGPT Low Lace
<img src="assets/prefab-chatgpt-low-lace.svg" alt="P1 ChatGPT Low Lace concept" width="100%">

Low collar · Conventional lacing

### P2 — ChatGPT High Lace
<img src="assets/prefab-chatgpt-high-lace.svg" alt="P2 ChatGPT High Lace concept" width="100%">

High collar · Conventional lacing

### P3 — Niki Low Stretch
<img src="assets/prefab-niki-low-stretch.svg" alt="P3 Niki Low Stretch concept" width="100%">

Low collar · Elastic bridge

### P4 — Niki High Stretch
<img src="assets/prefab-niki-high-stretch.svg" alt="P4 Niki High Stretch concept" width="100%">

High collar · Elastic bridge

<sub>These images are design-direction illustrations, not finished footwear renders or validated manufacturing models.</sub>

---

## Design system

<img src="assets/design-system-exploded.svg" alt="Wal.K conceptual footwear layer stack" width="100%">

Upper · Structural shell / reinforcement · Midsole lattice · Outsole / grip study

## Perforation library

<img src="assets/perforation-library.svg" alt="Wal.K perforation pattern families A1 Micro, A2 Gradient, A3 Hex, B1 Cellular, B2 Organic, B3 Lattice" width="100%">

**Pattern families:** A1 Micro · A2 Gradient · A3 Hex · B1 Cellular · B2 Organic · B3 Lattice

Research parameters: perforation on/off, pattern selection, diameter, pitch and component zones. Perforation geometry must be adjusted and tested for the specific process and material—including wall thickness, flex, tear resistance, snagging, cleanability and structural load.

## Materials / fabrication paths

<img src="assets/material-matrix.svg" alt="Wal.K material and process matrix" width="100%">

| Material family | Research use |
|---|---|
| TPU (FDM / SLS) | Flexible upper and flex zones |
| PA12 (SLS / MJF) | Durable shell and structural parts |
| Elastic resin | Fine-detail and surface studies |
| Silicone systems | Soft feel and cushioning research |
| Glass / carbon filled | Reinforcement and stiffness studies |

Material availability, design rules and pricing depend on the selected service, process and geometry. Craftcloud compatibility is a sourcing investigation—not a claim of footwear suitability or safety.

## Wal.K Creator

<img src="assets/creator-preview.svg" alt="Wal.K Creator interface concept" width="100%">

Creator workflow: **Prefab → Size / fit reference → Perforation → Material profile → CAD generation → Export**

Python starter:

```bash
python -m walk_creator
```

Desktop launcher: `launch_wal_k.bat`

- Current starter: Python GUI + OpenSCAD parametric model
- Export starter: STL
- STEP / 3MF and slicer-specific profiles: planned, not yet implemented

## Research status & safety

Wal.K is an open design experiment. Fit, traction, skate loads, flex fatigue, impact, moisture, skin-contact, chemical safety and manufacturability have not been validated. Encapsulation does not establish detoxification or safe material conversion; residuals, leaching, emissions and degradation require independent testing.

## Repository

- [CAD](cad/)
- [Creator app](app/)
- [Design brief](docs/DESIGN_BRIEF.md)
- [Materials & testing](docs/MATERIALS_AND_TESTING.md)
- [Export and size grading](docs/EXPORTS_AND_SIZE_GRADING.md)

**MIT License · LIBER Creative**
