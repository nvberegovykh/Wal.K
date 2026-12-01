# Wal.K image-derived build gates

**State: CONCEPT MODEL — NOT RELEASED FOR MANUFACTURING**

This build uses one oblique image. It isolates the largest bright component, samples a longitudinal envelope, then extrudes a tensor-field loft with an explicit width prior. Hidden surfaces, true orthographic height, internal construction, and fit cannot be recovered from this view.

Anchors used: **260.0 mm length**, **100.0 mm width**. Height prior: **108.1 mm**.

| Gate | State | Equation / evidence |
|---|---|---|
| `finite_field` | **PASS** | all values in X(s,theta) are finite |
| `station_domain` | **PASS** | 0=s0 < s1 < ... < sN=1 |
| `positive_scale` | **PASS** | L>0, W_anchor>0, W(s)>0 |
| `layer_clearance` | **PASS** | Z_top(s)>Z_bottom(s)+t_outsole+t_midsole |
| `fit_validation` | **BLOCKED** | Requires calibrated foot scan + fit review |
| `process_material_validation` | **BLOCKED** | Requires material grade + process envelope + tolerance stack |
| `physical_testing` | **BLOCKED** | Requires structural, fatigue, traction, and safety evidence |

Passing equations means this generated concept mesh is finite and its declared layer stack is ordered. It does not mean fit, comfort, safety, durability, traction, tolerances, or process suitability have been established. Manufacturing release remains blocked pending measured last/foot geometry, material and process specification, tolerance analysis, and physical tests.

## Review next

1. Provide front, side, heel, and outsole views with a calibration ruler and confirm left/right orientation.
2. Replace the width taper prior with foot-scan and last-derived sections; inspect contact and clearance across sizes.
3. Assign supplier-grade materials, bonding details, wall minima, and process-specific tolerances.
4. Run fit, flex-fatigue, compression, abrasion, bond, moisture, thermal, slip, and skin-contact reviews.
5. Record reviewer decisions in `build-log.jsonl`; only then clear the release gates.
