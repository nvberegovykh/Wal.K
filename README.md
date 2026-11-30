<div align="center">

<img src="assets/walk-mark.svg" width="132" alt="Wal.K mark">

# WAL.K

### Soft forms. Hard streets. Your fit, your form.

**An open footwear design experiment by LIBER Creative**

<img src="assets/walk-hero.svg" width="100%" alt="Wal.K concept hero">

</div>

---

## Four initial Wal.K prefabs

<table><tr>
<td align="center"><img src="assets/prefab-chatgpt-low-lace.svg" width="100%"><b>ChatGPT Low Lace</b><br/>Low collar · conventional lacing</td>
<td align="center"><img src="assets/prefab-chatgpt-high-lace.svg" width="100%"><b>ChatGPT High Lace</b><br/>High collar · conventional lacing</td>
</tr><tr>
<td align="center"><img src="assets/prefab-niki-low-stretch.svg" width="100%"><b>Niki Low Stretch</b><br/>Low collar · elastic bridge</td>
<td align="center"><img src="assets/prefab-niki-high-stretch.svg" width="100%"><b>Niki High Stretch</b><br/>High collar · elastic bridge</td>
</tr></table>

## Design language

Wal.K starts from the hand sketch: a low, grounded platform, flowing upper, bubbly volume, and a signature three-part ornament. Four initial families explore two collar heights and two closure approaches.

## Perforation & material study

<img src="assets/perforation-material-study.svg" width="100%" alt="Wal.K perforation material study">

The CAD starter includes toggleable perforation and adjustable diameter/pitch. Material/process-specific hole sizes, fatigue behavior, wall thickness, cleaning, snag and tear risks need coupon testing and supplier design-rule review.

## Creator

Configure a prefab and foot reference dimensions in the Python desktop app, generate the parametric OpenSCAD concept, then export STL. Material/process and slicing settings remain separate.

- **Requirements:** Python 3.10+ and OpenSCAD
- **Windows:** launch `launch_wal_k.bat`
- **Manual:** `python app/walk_creator.py`

## Material research

| Part | Candidate families |
|---|---|
| Flexible upper | TPU / TPE / flexible TPU |
| Sole concept | TPU; PA12 for rigid shape studies |
| Reinforcement study | Glass/carbon-filled nylon; composites |
| Cushion / soft insert | Elastic resins, silicone systems, elastomeric polyurethane |
| Ornament | Fine resin or polymer accent |

Craftcloud's live listing and supplier rules must be checked for each quote. Material menu availability is not wearable safety or performance validation.

## Research safety

The repository may document high-level hazardous-material chemistry, emissions, lifecycle and analytical verification. It does not provide toxic gas production recipes or hazardous feedstock-to-wearable conversion procedures. Encapsulation is not proof of detoxification: residuals, leaching, emissions and degradation must be independently assessed.

## Roadmap

- [x] Visual identity and four prefab directions
- [x] Desktop Creator scaffold
- [x] Parametric concept shell
- [x] Perforation parameters
- [x] Materials matrix
- [ ] Fit/last reference workflow
- [ ] Material-specific perforation presets
- [ ] Upper/sole modular interfaces
- [ ] STL / STEP / 3MF exporter research
- [ ] Coupon tests: flex, fatigue, abrasion, traction, moisture and bonding

MIT License · Open design research · LIBER Creative

