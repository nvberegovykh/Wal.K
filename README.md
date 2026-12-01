<div align="center">

# Wal.K
### OPEN FOOTWEAR DESIGN STUDIO

<img src="assets/product/p1-low-lace.jpg" alt="Unbranded lilac Wal.K footwear concept in studio lighting" width="100%">

**Explore the form. Configure a study. Keep the research open.**

[Open the Wal.K Studio web app](https://nvberegovykh.github.io/Wal.K/) · [Read the design brief](docs/DESIGN_BRIEF.md) · [Browse the research](docs/MATERIALS_AND_TESTING.md)

</div>

Wal.K is an open exploration of rounded, modular footwear forms. The project pairs a sculptural pod sole and flowing upper with a three-part heel detail. This repository contains the browser configurator, early parametric CAD, a desktop starter, and material and test planning.

## Studio configurator

The Pages app opens directly into the product studio. Inspect the high-resolution P1–P4 product studies and heel detail, choose a family, set fit and surface references, and export the selected configuration as JSON. The main preview uses the authored product renders; it does not present the coarse procedural mesh as finished footwear.

The browser viewer is a visual concept model. JSON export records configuration choices; it is not a manufacturing file. For the parametric OpenSCAD study, see [`cad/walk_base.scad`](cad/walk_base.scad). The desktop starter can export an STL concept shell when OpenSCAD is installed.

## Model a reference image

Open **Image modeler** in the web app to segment a product reference locally, enter measured length and width anchors, and download an editable silhouette shell as GLB or OpenSCAD with its dependency graph and build notes. For reproducible command-line builds and the equation gates, see [`docs/IMAGE_TO_PRODUCT.md`](docs/IMAGE_TO_PRODUCT.md).

The checked-in [reference GLB](examples/reference-build/wal-k-reference-build.glb) and [layered design script](examples/reference-build/wal-k-reference-build.scad) are generated from a single oblique shoe image. The source photo is not included. The mesh is an editable concept shell; it is not validated for fit, materials, manufacturing tolerances, or wear.

## Four starting families

| Family | Profile | Closure | Study render |
|---|---|---|---|
| P1 | Low | Lace | ![Unbranded P1 low lace concept render](assets/product/p1-low-lace.jpg) |
| P2 | High | Lace | ![Unbranded P2 high lace concept render](assets/product/p2-high-lace.jpg) |
| P3 | Low | Stretch bridge | ![Unbranded P3 low stretch concept render](assets/product/p3-low-stretch.jpg) |
| P4 | High | Stretch bridge | ![Unbranded P4 high stretch concept render](assets/product/p4-high-stretch.jpg) |

The studio also includes a separate unbranded heel detail and a lilac side render. All product studies are concept imagery, not validated footwear or manufacturing models.

## Research carried into the builder

- **Form:** broad, rounded outsole; generous toe volume; continuous upper; modular collar and closure studies.
- **Surface:** six perforation families (micro, gradient, hex, cellular, organic and lattice), with spacing controls for visual exploration.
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
