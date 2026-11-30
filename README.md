<div align="center">

<img src="assets/walk-mark.svg" width="132" alt="Wal.K mark">

# WAL.K

### Soft forms. Hard streets. Your fit, your form.

**An open footwear design experiment by LIBER Creative**

[Design language](#design-language) · [Creator](#creator) · [Materials](#materials) · [Roadmap](#roadmap)

<img src="assets/walk-hero.svg" width="100%" alt="Wal.K concept shoe silhouette illustration">

*Skate-inspired everyday footwear — sculptural, bubbly, modular, and personal.*

</div>

---

## Design language

Wal.K begins with a simple shape: a wide, grounded sole and an upper drawn as one fluid gesture. The original hand sketch is the origin—rounded collar, sweeping sidewall, long low profile, and circular heel-side element. We are developing that sketch into a coherent family rather than a single shoe.

| Design principle | Direction |
|---|---|
| **Silhouette** | Low, wide, rounded, almost liquid |
| **Feel** | Soft / bubbly, tactile, friendly |
| **Use** | Everyday wear with skate-inspired styling |
| **Signature** | Three-part ornament, interpreted as a motif—not copied from a specific cultural artifact |
| **Construction** | Modular upper, sole and reinforcement research |

## Four starting forms

<div align="center">
<img src="assets/prefab-grid.svg" width="100%" alt="Four Wal.K footwear concept variations">
</div>

| Prefab | Collar | Closure | Concept |
|---|---|---|---|
| **ChatGPT Low Lace** | Low | Lace | Everyday skate profile |
| **ChatGPT High Lace** | High | Lace | Padded, raised collar |
| **Niki Low Stretch** | Low | Elastic bridge | Clean slip-on instep |
| **Niki High Stretch** | High | Elastic bridge | High-collar slip-on |

Preset names are design labels for the first four explorations. Geometry is deliberately simple and **not a validated shoe last or wearable prototype**.

## Creator

The first desktop tool is a small Python launcher for the parametric model. It lets you select a preset, enter foot-length and width references, and write/export a model using OpenSCAD.

### Quick start

**Requirements:** Python 3.10+ and OpenSCAD installed.

**Windows:** double-click `launch_wal_k.bat`

Or launch manually:

```powershell
py -3 -m pip install -r requirements.txt
py -3 app/walk_creator.py
```

**macOS / Linux:**

```bash
python3 -m pip install -r requirements.txt
python3 app/walk_creator.py
```

The creator exports concept geometry to STL through OpenSCAD. Printer-specific slicing remains a separate step.

## Perforation & material-aware design

<div align="center">
<img src="assets/perforation-material-study.svg" width="100%" alt="Wal.K perforation material study illustration">
</div>

The parametric concept shell now includes a toggleable perforation grid and editable hole diameter/pitch. The pattern is only a visual starting point: different manufacturing processes and flexible/rigid materials need different hole sizes, spacing, edge distances, and fatigue testing. A porous pattern can weaken flex zones or create snag, tear, moisture and cleaning issues.

See the material/process matrix in [materials & test plan](docs/MATERIALS_AND_TESTING.md).

## Materials

Wal.K separates material functions rather than assuming one magic blend:

- **Flexible body:** TPU/TPE elastomers and other documented systems for soft, resilient behavior. Silicone-like softness is a target—not a desktop FDM capability claim.
- **Reinforcement:** fiberglass/resin research as a separate insert/component with controlled fabrication.
- **Outsole:** abrasion and grip research; printable concept geometry is not a tested skate sole.
- **Ornament:** molded, embossed, printed, or replaceable three-part badge.

See [materials & test plan](docs/MATERIALS_AND_TESTING.md).

> **Safety:** Do not skate in untested prototype footwear. Resin and fiberglass work can create chemical exposure, dust, splinters, and other hazards. Follow supplier SDS and use suitable controls. No skin-contact, protective, orthopedic, or performance claims are made.

## Roadmap

- [x] Project identity, design brief and preset families
- [x] Desktop launcher scaffold
- [x] Parametric concept geometry
- [x] STL workflow via OpenSCAD
- [ ] More expressive upper and sole geometry
- [ ] Foot-last references and measurement UX
- [ ] Size grading and fit-test iterations
- [ ] Modular upper / sole interfaces
- [ ] Verified printer profiles and 3MF export
- [ ] STEP export adapter research
- [ ] Material sample matrix and flex-fatigue testing
- [ ] Slip, abrasion, moisture, adhesion and wear evaluation

## Repository map

```
Wal.K/
├── app/                     Desktop creator
├── cad/                     Parametric OpenSCAD model
├── assets/                   SVG identity and concept illustrations
├── docs/                     Research & design notes
├── launch_wal_k.bat          Windows launcher
└── requirements.txt
```

## Contributing

Ideas, measured observations, material notes, model improvements and fit-test feedback are welcome. Please separate **tested results**, **hypotheses**, and **visual concepts** in issues or pull requests.

## License

MIT — see [LICENSE](LICENSE).

<div align="center">

**LIBER Creative · Wal.K**

*Walk your own form.*

</div>
