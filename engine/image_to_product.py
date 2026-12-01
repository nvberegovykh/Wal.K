#!/usr/bin/env python3
"""Traceable, single-view image-to-layered-CAD starter for Wal.K.

The extractor is deterministic. It estimates a silhouette; it does not recover
hidden geometry, infer certified fit, or replace multi-view photogrammetry.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import struct
import sys
import time
from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    from PIL import Image
except ImportError as exc:  # pragma: no cover - exercised by CLI users
    raise SystemExit("Install the image dependency with: python -m pip install -r requirements.txt") from exc


ENGINE_VERSION = "0.1.0"
STATIONS = 81
RING_SEGMENTS = 32


class Build:
    def __init__(self, image_path: Path, output: Path, length_mm: float, width_mm: float):
        self.image_path = image_path
        self.output = output
        self.length_mm = length_mm
        self.width_mm = width_mm
        self.started = time.perf_counter()
        self.logs: list[dict[str, Any]] = []

    def log(self, node: str, status: str, message: str, **details: Any) -> None:
        self.logs.append({"time": datetime.now(timezone.utc).isoformat(), "node": node,
                          "status": status, "message": message, **details})

    def run(self) -> dict[str, Any]:
        if not self.image_path.is_file():
            raise FileNotFoundError(self.image_path)
        if self.length_mm <= 0 or self.width_mm <= 0:
            raise ValueError("Length and width anchors must both be positive millimeters.")
        self.output.mkdir(parents=True, exist_ok=True)
        image_bytes = self.image_path.read_bytes()
        digest = hashlib.sha256(image_bytes).hexdigest()
        image = Image.open(self.image_path).convert("RGB")
        image.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
        pixels = list(image.getdata())
        gray = [int((r * 299 + g * 587 + b * 114) / 1000) for r, g, b in pixels]
        threshold = otsu(gray)
        mask = bytearray(1 if value >= threshold else 0 for value in gray)
        component, bbox, area = largest_component(mask, image.width, image.height)
        self.log("perception.segment", "complete", "Largest high-contrast component isolated.",
                 threshold=threshold, component_pixels=area, component_fraction=round(area / len(mask), 5))
        x0, y0, x1, y1 = bbox
        if x1 - x0 < 12 or y1 - y0 < 12:
            raise ValueError("The isolated foreground is too small to model. Use a clean, high-contrast product image.")

        # A fixed image-axis basis is safer for this oblique 3/4 reference than
        # pretending the extracted principal axis is a calibrated side view.
        # The measured envelope is sampled and smoothed into a spatial field.
        raw = column_envelope(component, image.width, image.height, bbox, STATIONS)
        smoothed = smooth_envelope(raw, radius=2)
        img_w, img_h = x1 - x0, y1 - y0
        scale_x = self.length_mm / img_w
        raw_height_mm = img_h * scale_x
        # 3/4 camera elevation inflates apparent vertical height; preserve its
        # variation but constrain it to a declared concept prior for preview.
        nominal_height = min(raw_height_mm, self.length_mm * 0.42)
        z_scale = nominal_height / img_h
        floor_px = [row[1] for row in smoothed]
        top_px = [row[0] for row in smoothed]
        bottom_z = [max(0.0, (y1 - y) * z_scale) for y in floor_px]
        top_z = [max(b + 1.0, nominal_height - max(0.0, y - y0) * z_scale) for y, b in zip(top_px, bottom_z)]
        base_min = min(bottom_z)
        bottom_z = [z - base_min for z in bottom_z]
        top_z = [max(b + 2.0, z - base_min) for b, z in zip(bottom_z, top_z)]
        station_s = [i / (STATIONS - 1) for i in range(STATIONS)]
        width_field = [self.width_mm * (0.69 + 0.31 * math.sin(math.pi * s) ** 0.42) for s in station_s]
        max_height = max(top_z)
        sole_t = min(13.0, max(8.0, max_height * 0.12))
        mid_t = min(10.0, max(5.0, max_height * 0.075))
        for i, z in enumerate(bottom_z):
            top_z[i] = max(top_z[i], z + sole_t + mid_t + 2.0)
        self.log("geometry.fields", "complete", "Station tensor field derived from the silhouette plus explicit width prior.",
                 station_count=STATIONS, length_anchor_mm=self.length_mm, width_anchor_mm=self.width_mm,
                 apparent_height_mm=round(raw_height_mm, 2), constrained_height_mm=round(max(top_z), 2),
                 width_field_source="user anchor + normalized footwear taper prior")

        layers = make_layers(station_s, bottom_z, top_z, width_field, sole_t, mid_t)
        graph = dependency_graph(digest, bbox, threshold, area, self.length_mm, self.width_mm, layers)
        checks = validate_equations(self.length_mm, self.width_mm, station_s, bottom_z, top_z, width_field, layers)
        # Geometry preflight is not a manufacturing release; evidence gates remain open.
        release_ready = False
        self.log("validation.equations", "complete", "Equation and mesh preflight completed; manufacturing release remains gated.",
                 pass_count=sum(c["status"] == "PASS" for c in checks), check_count=len(checks), release_ready=release_ready)

        sole_t = layers[0]["thickness_mm"]
        mid_t = layers[1]["thickness_mm"]
        mesh_layers = [make_mesh(layer, station_s, bottom_z, top_z, width_field, self.length_mm, sole_t, mid_t, RING_SEGMENTS)
                       for layer in layers]
        graph_path = self.output / "dependency-graph.json"
        scad_path = self.output / "wal-k-reference-build.scad"
        glb_path = self.output / "wal-k-reference-build.glb"
        report_path = self.output / "manufacturing-gates.md"
        log_path = self.output / "build-log.jsonl"
        manifest_path = self.output / "build-manifest.json"
        graph_path.write_text(json.dumps(graph, indent=2) + "\n")
        scad_path.write_text(scad_source(mesh_layers, layers, self.length_mm, self.width_mm))
        glb_path.write_bytes(write_glb(mesh_layers))
        report_path.write_text(report_markdown(checks, graph, self.length_mm, self.width_mm, max(top_z)))
        self.log("export.scad", "complete", "Layered OpenSCAD polyhedra written.", path=scad_path.name)
        self.log("export.glb", "complete", "Layered glTF binary preview written.", path=glb_path.name)
        self.logs.append({"time": datetime.now(timezone.utc).isoformat(), "node": "build.complete", "status": "complete",
                          "elapsed_seconds": round(time.perf_counter() - self.started, 3), "release_ready": release_ready})
        log_path.write_text("".join(json.dumps(item) + "\n" for item in self.logs))
        manifest = {"product": "Wal.K image-derived reference concept", "engine_version": ENGINE_VERSION,
                    "source": {"sha256": digest, "file_name": self.image_path.name,
                               "dimensions_px": list(image.size), "not_copied_to_output": True},
                    "anchors_mm": {"length": self.length_mm, "width": self.width_mm},
                    "coordinate_field": "X(s,theta)=(L*(s-0.5), W(s)*cos(theta), C(s)+H(s)*sin(theta))",
                    "station_count": STATIONS,
                    "field_stations": [{"s": round(s, 6), "bottom_z_mm": round(b, 3), "top_z_mm": round(t, 3),
                                        "width_mm": round(w, 3)} for s, b, t, w in zip(station_s, bottom_z, top_z, width_field)],
                    "layers": layers, "checks": checks,
                    "release_ready": release_ready, "release_blockers": [
                        "Single oblique image: hidden surfaces and true orthographic dimensions are unknown.",
                        "No calibrated foot scan, fit trial, manufacturing process, material grade, or tolerance stack.",
                        "No structural, fatigue, traction, chemical, or skin-contact test evidence."],
                    "outputs": [graph_path.name, scad_path.name, glb_path.name, report_path.name, log_path.name, manifest_path.name]}
        manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
        return manifest


def otsu(gray: list[int]) -> int:
    histogram = [0] * 256
    for value in gray:
        histogram[value] += 1
    total, sum_all = len(gray), sum(i * n for i, n in enumerate(histogram))
    left_n = left_sum = best_var = 0
    threshold = 128
    for t, count in enumerate(histogram):
        left_n += count
        left_sum += t * count
        right_n = total - left_n
        if left_n == 0 or right_n == 0:
            continue
        delta = left_sum / left_n - (sum_all - left_sum) / right_n
        variance = left_n * right_n * delta * delta
        if variance > best_var:
            threshold, best_var = t, variance
    return threshold


def largest_component(mask: bytearray, width: int, height: int) -> tuple[bytearray, tuple[int, int, int, int], int]:
    # Iterative 8-connected flood fill, in-place visitation, no image is uploaded.
    seen = bytearray(len(mask))
    best: list[int] = []
    for start, value in enumerate(mask):
        if not value or seen[start]:
            continue
        queue = deque([start]); seen[start] = 1; component = []
        while queue:
            p = queue.popleft(); component.append(p)
            x, y = p % width, p // width
            for dy in (-1, 0, 1):
                yy = y + dy
                if yy < 0 or yy >= height: continue
                for dx in (-1, 0, 1):
                    xx = x + dx
                    if dx == 0 and dy == 0 or xx < 0 or xx >= width: continue
                    n = yy * width + xx
                    if mask[n] and not seen[n]: seen[n] = 1; queue.append(n)
        if len(component) > len(best): best = component
    if not best:
        raise ValueError("No foreground component found. Use a clean product photo with a contrasting background.")
    xs = [p % width for p in best]; ys = [p // width for p in best]
    result = bytearray(len(mask))
    for p in best: result[p] = 1
    return result, (min(xs), min(ys), max(xs) + 1, max(ys) + 1), len(best)


def column_envelope(mask: bytearray, width: int, height: int, bbox: tuple[int, int, int, int], count: int) -> list[tuple[float, float]]:
    x0, y0, x1, y1 = bbox
    result = []
    for i in range(count):
        a = x0 + int((x1 - x0) * i / count)
        b = x0 + max(int((x1 - x0) * (i + 1) / count), int((x1 - x0) * i / count) + 1)
        ys = [y for x in range(a, min(b, x1)) for y in range(y0, y1) if mask[y * width + x]]
        if ys: result.append((float(min(ys)), float(max(ys))))
        else: result.append((float("nan"), float("nan")))
    for i, pair in enumerate(result):
        if math.isnan(pair[0]):
            nearest = min((j for j, v in enumerate(result) if not math.isnan(v[0])), key=lambda j: abs(j - i))
            result[i] = result[nearest]
    return result


def smooth_envelope(values: list[tuple[float, float]], radius: int) -> list[tuple[float, float]]:
    out = []
    for i in range(len(values)):
        segment = values[max(0, i-radius):min(len(values), i+radius+1)]
        out.append((sum(v[0] for v in segment) / len(segment), sum(v[1] for v in segment) / len(segment)))
    return out


def make_layers(s: list[float], bottom: list[float], top: list[float], width: list[float], sole_t: float, mid_t: float) -> list[dict[str, Any]]:
    return [
        {"id": "outsole", "material": "unassigned", "color": [0.26, 0.27, 0.31, 1],
         "equation": "Z_b(s) .. Z_b(s)+t_outsole", "thickness_mm": round(sole_t, 3)},
        {"id": "midsole", "material": "unassigned", "color": [0.67, 0.65, 0.72, 1],
         "equation": "Z_b(s)+t_outsole .. Z_b(s)+t_outsole+t_midsole", "thickness_mm": round(mid_t, 3)},
        {"id": "upper", "material": "unassigned", "color": [0.73, 0.61, 0.92, 1],
         "equation": "Z_b(s)+t_outsole+t_midsole .. Z_top(s)", "thickness_mm": None}
    ]


def dependency_graph(digest: str, bbox: tuple[int, int, int, int], threshold: int, area: int,
                     length: float, width: float, layers: list[dict[str, Any]]) -> dict[str, Any]:
    return {"schema": "walk.image-product-graph/1.0", "source_hash_sha256": digest,
            "nodes": [
                {"id": "input.image", "type": "image", "depends_on": [], "status": "complete", "hash": digest},
                {"id": "perception.segment", "type": "deterministic-image-worker", "depends_on": ["input.image"], "status": "complete",
                 "method": "Otsu luminance threshold + largest 8-connected component", "threshold": threshold,
                 "foreground_pixels": area, "bbox_px": list(bbox), "confidence": 0.72},
                {"id": "anchors.scale", "type": "user-anchors", "depends_on": ["perception.segment"], "status": "complete",
                 "length_mm": length, "width_mm": width, "projection_note": "Length and width are user-provided anchors; the image is oblique."},
                {"id": "fields.cross_section", "type": "parametric-field", "depends_on": ["perception.segment", "anchors.scale"], "status": "complete",
                 "equation": "X(s,theta)=(L*(s-0.5), W(s)*cos(theta), C(s)+H(s)*sin(theta))",
                 "s_domain": [0, 1], "theta_domain_rad": [0, 6.283185], "station_count": STATIONS,
                 "confidence": {"longitudinal_silhouette": 0.48, "height": 0.24, "transverse_width": 0.18}},
                *[{"id": "layer." + layer["id"], "type": "manufacturing-layer", "depends_on": ["fields.cross_section"],
                   "status": "complete", "equation": layer["equation"], "material": layer["material"]} for layer in layers],
                {"id": "validation.equations", "type": "gate-worker", "depends_on": ["fields.cross_section"] + ["layer."+x["id"] for x in layers],
                 "status": "complete", "release_state": "blocked_pending_evidence"},
                {"id": "export.design-script", "type": "export-worker", "depends_on": ["validation.equations"],
                 "status": "complete", "outputs": ["wal-k-reference-build.scad", "wal-k-reference-build.glb"]} ]}


def cross_sections(s: list[float], bottom: list[float], top: list[float], width: list[float], length: float,
                   kind: str, sole_t: float, mid_t: float, ring_segments: int) -> tuple[list[list[float]], list[list[int]]]:
    points: list[list[float]] = []
    faces: list[list[int]] = []
    for i, u in enumerate(s):
        base = bottom[i]
        upper_floor = base + sole_t + mid_t
        if kind == "outsole": lo, hi = base, base + sole_t
        elif kind == "midsole": lo, hi = base + sole_t, upper_floor
        else: lo, hi = upper_floor, max(upper_floor + 1.0, top[i])
        height = max(1.0, hi - lo)
        cx = (u - 0.5) * length
        mid = (lo + hi) * 0.5
        rx = max(1.0, width[i] * 0.5)
        rz = height * 0.5
        taper = 0.76 + 0.24 * math.sin(math.pi * u) ** 0.5
        for j in range(ring_segments):
            angle = (j / ring_segments) * math.tau
            points.append([cx, math.cos(angle) * rx * taper, mid + math.sin(angle) * rz])
    # Surface quads triangulated, then end caps with center points.
    n = ring_segments
    for i in range(len(s) - 1):
        for j in range(n):
            a=i*n+j; b=i*n+(j+1)%n; c=(i+1)*n+(j+1)%n; d=(i+1)*n+j
            faces.extend([[a,b,c],[a,c,d]])
    for ring, reverse in ((0, True), (len(s)-1, False)):
        center_idx=len(points)
        center_x=points[ring*n][0]
        center_y=sum(points[ring*n+j][1] for j in range(n))/n
        center_z=sum(points[ring*n+j][2] for j in range(n))/n
        points.append([center_x,center_y,center_z])
        for j in range(n):
            a=ring*n+j; b=ring*n+(j+1)%n
            faces.append([center_idx,b,a] if reverse else [center_idx,a,b])
    return points, faces


def make_mesh(layer: dict[str, Any], s: list[float], bottom: list[float], top: list[float], width: list[float],
              length: float, sole_t: float, mid_t: float, seg: int) -> dict[str, Any]:
    points, faces = cross_sections(s, bottom, top, width, length, layer["id"], sole_t, mid_t, seg)
    return {"name": layer["id"], "color": layer["color"], "points": points, "faces": faces}


def validate_equations(length: float, width: float, s: list[float], bottom: list[float], top: list[float],
                       field_width: list[float], layers: list[dict[str, Any]]) -> list[dict[str, str]]:
    finite = all(math.isfinite(x) for arr in (s,bottom,top,field_width) for x in arr)
    ordered = len(s) == STATIONS and all(s[i] < s[i+1] for i in range(len(s)-1))
    positive = length > 0 and width > 0 and min(field_width) > 0
    stack = all(top[i] > bottom[i] + layers[0]["thickness_mm"] + layers[1]["thickness_mm"] for i in range(len(s)))
    checks = [{"id": "finite_field", "status": "PASS" if finite else "FAIL", "equation": "all values in X(s,theta) are finite"},
              {"id": "station_domain", "status": "PASS" if ordered else "FAIL", "equation": "0=s0 < s1 < ... < sN=1"},
              {"id": "positive_scale", "status": "PASS" if positive else "FAIL", "equation": "L>0, W_anchor>0, W(s)>0"},
              {"id": "layer_clearance", "status": "PASS" if stack else "FAIL", "equation": "Z_top(s)>Z_bottom(s)+t_outsole+t_midsole"},
              {"id": "fit_validation", "status": "BLOCKED", "equation": "Requires calibrated foot scan + fit review"},
              {"id": "process_material_validation", "status": "BLOCKED", "equation": "Requires material grade + process envelope + tolerance stack"},
              {"id": "physical_testing", "status": "BLOCKED", "equation": "Requires structural, fatigue, traction, and safety evidence"}]
    return checks


def scad_source(mesh_layers: list[dict[str, Any]], layers: list[dict[str, Any]], length: float, width: float) -> str:
    lines = ["// Generated by Wal.K image_to_product.py — concept reference only.",
             "// Polygonal loft stations are derived from a single oblique silhouette.",
             f"// Explicit anchors: length={length:.2f} mm, width={width:.2f} mm.",
             "$fn = 48;", ""]
    for item in mesh_layers:
        if "points" not in item: continue
        name=item["name"]
        pts=item["points"]; faces=item["faces"]
        lines.append(f"module {name}() {{")
        lines.append("  polyhedron(points=[")
        lines.append(",\n".join("    [%.4f, %.4f, %.4f]" % tuple(p) for p in pts))
        lines.append("  ], faces=[")
        lines.append(",\n".join("    [%s]" % ", ".join(map(str,f)) for f in faces))
        lines.append("  ], convexity=10);\n}")
    lines += ["", "// Layers remain individually selectable for inspection.", "color([0.26,0.27,0.31]) outsole();",
              "color([0.67,0.65,0.72]) midsole();", "color([0.73,0.61,0.92]) upper();",
              "// This file is a geometry study. It is not manufacturing released.", ""]
    return "\n".join(lines)


def write_glb(mesh_layers: list[dict[str, Any]]) -> bytes:
    # Minimal glTF 2.0 writer: packed positions/indices, separate PBR materials.
    binary = bytearray(); views=[]; accessors=[]; meshes=[]; nodes=[]; materials=[]
    for idx, mesh in enumerate(mesh_layers):
        if "points" not in mesh: continue
        while len(binary)%4: binary.append(0)
        pos_offset=len(binary)
        # glTF scene coordinates are meters; source design values are millimeters.
        scaled_positions = [[v * 0.001 for v in p] for p in mesh["points"]]
        for p in scaled_positions: binary.extend(struct.pack("<3f",*p))
        pos_length=len(binary)-pos_offset
        positions=scaled_positions
        views.append({"buffer":0,"byteOffset":pos_offset,"byteLength":pos_length,"target":34962})
        accessors.append({"bufferView":len(views)-1,"componentType":5126,"count":len(positions),"type":"VEC3",
                          "min":[min(p[k] for p in positions) for k in range(3)],"max":[max(p[k] for p in positions) for k in range(3)]})
        pos_accessor=len(accessors)-1
        while len(binary)%4: binary.append(0)
        ix_offset=len(binary); flat=[v for f in mesh["faces"] for v in f]
        for v in flat: binary.extend(struct.pack("<I",v))
        views.append({"buffer":0,"byteOffset":ix_offset,"byteLength":len(binary)-ix_offset,"target":34963})
        accessors.append({"bufferView":len(views)-1,"componentType":5125,"count":len(flat),"type":"SCALAR","min":[min(flat)],"max":[max(flat)]})
        materials.append({"name":mesh["name"],"pbrMetallicRoughness":{"baseColorFactor":mesh["color"],"metallicFactor":0.0,"roughnessFactor":0.68}})
        meshes.append({"name":mesh["name"],"primitives":[{"attributes":{"POSITION":pos_accessor},"indices":len(accessors)-1,"material":idx,"mode":4}]})
        nodes.append({"name":mesh["name"],"mesh":len(meshes)-1})
    while len(binary)%4: binary.append(0)
    doc={"asset":{"version":"2.0","generator":"Wal.K deterministic silhouette loft"},"scene":0,"scenes":[{"nodes":list(range(len(nodes)))}],
         "nodes":nodes,"meshes":meshes,"materials":materials,"buffers":[{"byteLength":len(binary)}],"bufferViews":views,"accessors":accessors}
    js=json.dumps(doc,separators=(",",":"),ensure_ascii=False).encode()
    while len(js)%4: js += b" "
    total=12+8+len(js)+8+len(binary)
    return struct.pack("<4sII",b"glTF",2,total)+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(binary),b"BIN\x00")+binary


def report_markdown(checks: list[dict[str, str]], graph: dict[str, Any], length: float, width: float, height: float) -> str:
    rows="\n".join(f"| `{c['id']}` | **{c['status']}** | {c['equation']} |" for c in checks)
    return f"""# Wal.K image-derived build gates

**State: CONCEPT MODEL — NOT RELEASED FOR MANUFACTURING**

This build uses one oblique image. It isolates the largest bright component, samples a longitudinal envelope, then extrudes a tensor-field loft with an explicit width prior. Hidden surfaces, true orthographic height, internal construction, and fit cannot be recovered from this view.

Anchors used: **{length:.1f} mm length**, **{width:.1f} mm width**. Height prior: **{height:.1f} mm**.

| Gate | State | Equation / evidence |
|---|---|---|
{rows}

Passing equations means this generated concept mesh is finite and its declared layer stack is ordered. It does not mean fit, comfort, safety, durability, traction, tolerances, or process suitability have been established. Manufacturing release remains blocked pending measured last/foot geometry, material and process specification, tolerance analysis, and physical tests.

## Review next

1. Provide front, side, heel, and outsole views with a calibration ruler and confirm left/right orientation.
2. Replace the width taper prior with foot-scan and last-derived sections; inspect contact and clearance across sizes.
3. Assign supplier-grade materials, bonding details, wall minima, and process-specific tolerances.
4. Run fit, flex-fatigue, compression, abrasion, bond, moisture, thermal, slip, and skin-contact reviews.
5. Record reviewer decisions in `build-log.jsonl`; only then clear the release gates.
"""


def main(argv: list[str] | None = None) -> int:
    parser=argparse.ArgumentParser(description="Build traceable layered Wal.K concept CAD from a clean product image.")
    parser.add_argument("image", type=Path, help="Input product photo; never copied into output")
    parser.add_argument("--length-mm",type=float,required=True,help="Known product/last length anchor")
    parser.add_argument("--width-mm",type=float,required=True,help="Known max-foot/last width anchor")
    parser.add_argument("--out",type=Path,default=Path("build/image-product"),help="Build output folder")
    args=parser.parse_args(argv)
    try:
        manifest=Build(args.image,args.out,args.length_mm,args.width_mm).run()
    except Exception as exc:
        print(f"build failed: {exc}",file=sys.stderr); return 2
    print(json.dumps({"status":"concept_complete","release_ready":manifest["release_ready"],"outputs":[str(args.out / p) for p in manifest["outputs"]]},indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
