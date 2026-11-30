#!/usr/bin/env python3
"""Wal.K Creator — concept shell parametric CAD launcher (Python stdlib)."""
from pathlib import Path
import shutil
import subprocess
import tkinter as tk
from tkinter import ttk, filedialog, messagebox

ROOT = Path(__file__).resolve().parents[1]
CAD = ROOT / "cad" / "walk_base.scad"

PRESETS = {
    "ChatGPT Low Lace": {"collar": 0, "closure": 0},
    "ChatGPT High Lace": {"collar": 1, "closure": 0},
    "Niki Low Stretch": {"collar": 0, "closure": 1},
    "Niki High Stretch": {"collar": 1, "closure": 1},
}

def locate_openscad():
    candidates = ["openscad", "OpenSCAD"]
    for name in candidates:
        found = shutil.which(name)
        if found:
            return found
    for path in (r"C:\Program Files\OpenSCAD\openscad.exe",
                 r"C:\Program Files (x86)\OpenSCAD\openscad.exe"):
        if Path(path).exists():
            return path
    return None

class Creator(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Wal.K Creator")
        self.geometry("480x420")
        self.minsize(440, 390)
        self.configure(bg="#17141e")
        self.preset = tk.StringVar(value=list(PRESETS)[0])
        self.length = tk.StringVar(value="260")
        self.width = tk.StringVar(value="100")
        self.out = tk.StringVar(value=str(Path.home() / "WalK_Prototype.stl"))
        self._build()

    def _build(self):
        style = ttk.Style(self)
        try: style.theme_use("clam")
        except tk.TclError: pass
        style.configure("TFrame", background="#17141e")
        style.configure("TLabel", background="#17141e", foreground="#f3eaff")
        style.configure("TButton", padding=8)
        style.configure("TCombobox", fieldbackground="#292432")
        root = ttk.Frame(self, padding=22); root.pack(fill="both", expand=True)
        ttk.Label(root, text="WAL.K / CREATOR", font=("Segoe UI", 19, "bold")).pack(anchor="w")
        ttk.Label(root, text="Parametric concept shell • STL workflow", foreground="#c0a9df").pack(anchor="w", pady=(2,16))
        ttk.Label(root, text="Prefab").pack(anchor="w")
        ttk.Combobox(root, textvariable=self.preset, values=list(PRESETS), state="readonly").pack(fill="x", pady=(4,12))
        fields = ttk.Frame(root); fields.pack(fill="x")
        for label, var in (("Foot-length input (mm)", self.length), ("Foot-width reference (mm)", self.width)):
            col = ttk.Frame(fields); col.pack(side="left", expand=True, fill="x", padx=(0,8))
            ttk.Label(col, text=label).pack(anchor="w")
            ttk.Entry(col, textvariable=var).pack(fill="x", pady=(4,10))
        ttk.Label(root, text="Export file").pack(anchor="w")
        row = ttk.Frame(root); row.pack(fill="x", pady=(4,12))
        ttk.Entry(row, textvariable=self.out).pack(side="left", fill="x", expand=True)
        ttk.Button(row, text="Browse", command=self.browse).pack(side="left", padx=(6,0))
        ttk.Button(root, text="Generate OpenSCAD / Export STL", command=self.generate).pack(fill="x")
        ttk.Label(root, text="Concept geometry only — not fit-validated or skate-ready.", foreground="#d4b5ff", wraplength=400).pack(anchor="w", pady=(12,0))

    def browse(self):
        p = filedialog.asksaveasfilename(defaultextension=".stl", filetypes=[("STL","*.stl")])
        if p: self.out.set(p)

    def generate(self):
        try:
            length = float(self.length.get()); width = float(self.width.get())
            if not 180 <= length <= 360 or not 65 <= width <= 150:
                raise ValueError("Please enter plausible millimetre parameters within the displayed model range.")
        except ValueError as e:
            messagebox.showerror("Input check", str(e)); return
        if not CAD.exists():
            messagebox.showerror("Model missing", f"Could not locate CAD source:\n{CAD}"); return
        preset = PRESETS[self.preset.get()]
        scad = Path(self.out.get()).with_suffix(".scad")
        stl = Path(self.out.get())
        params = f'foot_length={length}; foot_width={width}; collar_high={preset["collar"]}; stretch_closure={preset["closure"]};'
        text = CAD.read_text(encoding="utf-8")
        scad.write_text(params + "\n" + text, encoding="utf-8")
        exe = locate_openscad()
        if not exe:
            messagebox.showinfo("SCAD saved", f"Saved model source:\n{scad}\n\nInstall OpenSCAD to export STL.")
            return
        try:
            subprocess.run([exe, "-o", str(stl), str(scad)], check=True, capture_output=True, text=True)
            messagebox.showinfo("Export complete", f"Created:\n{scad}\n\n{stl}")
        except subprocess.CalledProcessError as e:
            messagebox.showerror("OpenSCAD export failed", e.stderr or str(e))

if __name__ == "__main__":
    Creator().mainloop()
