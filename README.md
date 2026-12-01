<div align="center">

# Wal.K
### OPEN FOOTWEAR DESIGN STUDIO

<img src="assets/product/p1-low-lace.jpg" alt="Unbranded lilac Wal.K footwear concept in studio lighting" width="100%">

**Explore the form. Configure a study. Keep the research open.**

[Open the Wal.K Studio web app](https://nvberegovykh.github.io/Wal.K/) · [Read the design brief](docs/DESIGN_BRIEF.md) · [Browse the research](docs/MATERIALS_AND_TESTING.md)

</div>

Wal.K is an open exploration of rounded, modular footwear forms. The project pairs a sculptural pod sole and flowing upper with a three-part heel detail. This repository contains the browser configurator, early parametric CAD, a desktop starter, and material and test planning.

## Studio configurator

The Pages app opens with an authored product render and an adjustable 3D concept model. Choose Low Lace, High Lace, Low Stretch or High Stretch; set an EU size and width; recolor the upper, midsole and outsole; then export a dimensioned STL study. The STL is not fit-validated, manufacturing-released, or suitable for wear.

The product render is authored reference imagery; the adjustable 3D model is a separate parametric concept mesh. STL preserves geometry and millimetre scale, but not material colors. For the accompanying parametric OpenSCAD study and sizing assumptions, see [`cad/walk_base.scad`](cad/walk_base.scad) and [`docs/EXPORTS_AND_SIZE_GRADING.md`](docs/EXPORTS_AND_SIZE_GRADING.md).

## Four style variants

| Family | Profile | Closure | Study render |
|---|---|---|---|
| Low Lace | Low | Lace | ![Low lace footwear concept render](assets/product/p1-low-lace.jpg) |
| High Lace | High | Lace | ![High lace footwear concept render](assets/product/p2-high-lace.jpg) |
| Low Stretch | Low | Stretch bridge | ![Low stretch footwear concept render](assets/product/p3-low-stretch.jpg) |
| High Stretch | High | Stretch bridge | ![High stretch footwear concept render](assets/product/p4-high-stretch.jpg) |

The studio also includes a separate heel detail. Product renders are concept imagery, not validated footwear or manufacturing models.

## Design research

- **Form:** broad, rounded outsole; generous toe volume; continuous upper; modular collar and closure studies.
- **Surface:** the research library documents six perforation families (micro, gradient, hex, cellular, organic and lattice); these are not exposed as finished builder controls.
- **Materials:** TPU, PA12, elastic resin, silicone and filled reinforcement are research candidates. Labels do not establish suitability.
- **Validation:** plan flex cycling, compression, abrasion, bonding, moisture, thermal, slip, fit and skin-contact investigations before any wear claim.

See [`docs/MATERIALS_AND_TESTING.md`](docs/MATERIALS_AND_TESTING.md) and [`docs/EXPORTS_AND_SIZE_GRADING.md`](docs/EXPORTS_AND_SIZE_GRADING.md) for the full notes and limits.

## LIBER / Full Stop collection

Wal.K is one of four independent concept studies. Open the [Full Stop collection](https://github.com/nvberegovykh/Liber-Full-Stop), [Wal.P creative console](https://nvberegovykh.github.io/walp-creative-console/), [Wal.S apparel concept](https://nvberegovykh.github.io/Liber-Full-Stop/), and [Form / Field chair study](https://nvberegovykh.github.io/form-field-chair/).

## Run the desktop starter

```bash
python -m walk_creator
```

The GUI is an early OpenSCAD launcher. Install OpenSCAD and use `launch_wal_k.bat` on Windows. STEP, 3MF and slicer-specific profiles are not implemented.

## Safety and status

Wal.K is an open design experiment. Fit, traction, fatigue, impact, moisture, skin contact, chemical safety and manufacturability have not been validated. Perforations and printed material names are visual research parameters, not performance specifications.

## Repository

- [Web configurator](index.html)
- [Parametric CAD](cad/)
- [Desktop starter](app/)
- [Design brief](docs/DESIGN_BRIEF.md)
- [Materials and testing](docs/MATERIALS_AND_TESTING.md)

**MIT License**
