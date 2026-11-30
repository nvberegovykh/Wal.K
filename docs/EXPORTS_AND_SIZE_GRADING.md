# Size Grading & Export Strategy

## Inputs

Use measured foot dimensions in millimetres, not shoe-label conversion alone:

- foot length (standing, larger foot)
- ball width
- heel width
- instep circumference / height
- desired toe allowance
- intended sock thickness

Foot dimensions alone are not a validated shoe last. The current model is only a parametric visual shell.

## Export pipeline

**Current:** Python GUI → OpenSCAD source → STL via OpenSCAD CLI.

**Planned, not yet implemented:**
- 3MF (validate target slicer workflows)
- STEP (add a verified CAD export route)
- OBJ (surface export adapter)

## Printer profiles

Printer profiles should check build envelope, units, orientation and mesh output. A profile cannot promise print success or recommend a material without machine/material validation.

## Fit iteration

1. Measure both feet while standing.
2. Use the larger foot as the starting dimension.
3. Generate an unwearable visual/fit-check prototype.
4. Inspect volume, toe clearance, width, instep and collar.
5. Revise parameters and repeat.
6. Keep dated notes and compare versions.
