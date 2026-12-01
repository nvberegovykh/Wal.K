# Image-to-product modeling workflow

Wal.K now has a browser workflow and a reproducible Python engine for turning a product photo into an editable, layered footwear concept.

## Run it locally

```bash
python -m pip install -r requirements.txt
python engine/image_to_product.py reference.jpg --length-mm 260 --width-mm 100 --out build/my-reference
```

Supply measured length and maximum width anchors. The input image is read locally and is not copied to the output directory. The engine writes:

- `dependency-graph.json` — worker nodes, inputs, and dependencies;
- `build-manifest.json` — station values, scale anchors, confidence, equation results, and release blockers;
- `wal-k-reference-build.scad` — independently inspectable outsole, midsole, and upper polyhedra;
- `wal-k-reference-build.glb` — three named material layers for a 3D viewer;
- `manufacturing-gates.md` — equations that passed and evidence still required;
- `build-log.jsonl` — append-ordered worker and export events for this run.

The GitHub Pages app has the same local-only image flow under **Image modeler**. It segments the reference in the browser and exports GLB, OpenSCAD, and JSON without uploading the image. The model is an intentionally rough silhouette shell; the studio's polished product view uses the checked-in product renders instead.

## Geometry model

The OpenSCAD script stores dimensions in millimeters; the GLB converts vertex coordinates to meters as required by glTF. The design field uses normalized shoe length `s ∈ [0, 1]` and circumferential coordinate `θ ∈ [0, 2π]`:

```text
X(s, θ) = (L · (s − 1/2), W(s) · cos θ, C(s) + H(s) · sin θ)
```

`L` is the user's length anchor. `W(s)` is a declared taper prior scaled by the supplied maximum-width anchor; it is not estimated from a side-view silhouette. The photo supplies a smoothed top and bottom envelope. Outsole and midsole thicknesses are explicit concept priors. The outputs include 81 stations per layer and keep the profile available as values so the field can be inspected and replaced with measured data.

The current perception worker is deterministic: grayscale Otsu thresholding plus the largest 8-connected component, followed by an 81-station envelope. It is not an AI image classifier, and an oblique image can confuse background highlights, shadows, perspective, and actual product boundaries. Its confidence is deliberately low for height and width.

## What equation passes mean

The engine checks finite field values, ordered stations, positive dimensions, and clearance between the declared sole stack and upper envelope. Those checks establish that the generated concept geometry can be formed from its own equations. They do **not** establish that the geometry fits a foot, has a sound wall thickness, prints within a particular process window, or is safe and durable to wear.

Fit, process/material, and physical-test gates remain blocked. Clear them only with calibrated multi-view or scan data, a validated last, supplier-grade material and process limits, a tolerance stack, qualified review, and documented fit, flex-fatigue, compression, abrasion, bonding, moisture, thermal, traction, and skin-contact evidence.

## Reference build

The checked-in reference output is based on one oblique 3/4 sneaker image and 260 × 100 mm user-entered scale anchors. It is a traceable concept demonstration, **not a manufacturing release**. The original image is not part of this repository.

See [`../examples/reference-build/manufacturing-gates.md`](../examples/reference-build/manufacturing-gates.md), [`../examples/reference-build/dependency-graph.json`](../examples/reference-build/dependency-graph.json), and [`../examples/reference-build/build-manifest.json`](../examples/reference-build/build-manifest.json).
