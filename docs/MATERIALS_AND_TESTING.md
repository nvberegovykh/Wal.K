# Materials & Testing Research

## Material roles (hypotheses)

| Role | Research direction | Unknowns |
|---|---|---|
| Flexible body | TPU/TPE elastomers; investigate silicone-like feel | shore hardness, fatigue, print/process limits |
| Cushioning | Separate elastomer structures or insert | compression set, rebound, heat |
| Reinforcement | Fiberglass/resin component, separately fabricated | flex cracking, edge encapsulation, bonding |
| Outsole | Abrasion- and slip-resistant compound | grip on wet/dry surfaces, wear, delamination |
| Decorative mark | embossed or replaceable badge | retention and snag behavior |

## Safety notes

- Material labels do not prove skin-contact suitability.
- Resin and fiberglass work may create fumes, reactive exposure, dust, and fiber hazards. Read the supplier SDS and use appropriate process controls.
- Do not print or use a material outside its specified process envelope.
- Do not expose unencapsulated fibers at the footwear surface.
- Avoid wearer testing until geometry, materials, bonding, edges, and structural integrity have been reviewed.

## Test matrix

| Test | Purpose | Record |
|---|---|---|
| Flex cycling | identify cracks and fatigue | cycle count, location, photos |
| Compression / recovery | quantify permanent set | load, duration, recovered height |
| Abrasion | surface wear | method, mass/visual loss |
| Bond / peel | modular interface strength | force, failure mode |
| Moisture | dimensional and bond changes | exposure and measurements |
| Thermal | shape and properties under temperature | conditions, observations |
| Slip | outsole traction characterization | surface and conditions |
| Fit | pressure and clearance observations | foot scan/measurements, discomfort |

No performance or protective claim is supported until reproducible test data exists.


# Material / Process Matrix (Research)

This matrix is a screening guide for **prototype parts**, based on material categories shown in Craftcloud's published material guide. Availability can vary by geometry, region, supplier and quote. Always re-check the service's live material list before submitting a part.

## Candidate roles for Wal.K components

| Component | First candidates to quote | Why / trade-offs | Current use recommendation |
|---|---|---|---|
| Flexible upper mock-up | FDM TPU, SLS flexible TPU, MJF flexible TPU, FDM TPE | Rubber-like flexibility; abrasion and tear behavior differ by grade/process | Shape and flex coupons first |
| Soft cushioning / inserts | Elastic resin, durable resin, silicone resin, elastomeric polyurethane, pure silicone options | Resins/elastomers have differing softness, rebound, fatigue and chemical behavior; some are photopolymers | Test sample geometry only; not foot-contact approved by default |
| Sole geometry prototype | SLS PA12, MJF PA12, TPU family | PA12 gives robust geometry but not soft cushioning; TPU is flexible but process/grade matters | Prototype outsole shape and attachment |
| Rigid reinforcement study | Glass-filled nylon PA12/PA6, carbon-fiber nylon, CF PETG/ASA/PPA, rigid resin | Stiffness and dimensional stability increase; flexibility and impact behavior can decrease | Separate component; never expose sharp fibers |
| Ornament / badge | High-detail resin, standard resin, multicolor PolyJet, PLA/PETG | Fine surface detail or color, but decorative resins may be brittle or heat-sensitive | Detachable, non-load-bearing accent |
| Structural attachment | Nylon/engineering thermoplastic prototypes; machined or metal inserts only where warranted | Interface strength, creep, corrosion and fatigue need testing | Test interface and failure mode separately |

## Craftcloud material-category coverage (examples, not exhaustive)

Published guide categories include engineering plastics, standard plastics, functional/prototyping resins, flexible plastics, composites, nylons, metals and more. Examples include TPU/TPE, flexible TPU (SLS/MJF), silicone resin, elastic resin, silicone rubber options, elastomeric polyurethane, durable/tough resins, PA12/PA11, glass-filled and carbon-filled nylon, CF PETG/ASA, recycled PLA/ABS, and metal options.

**Do not treat all listings as suitable for wearable footwear.** Online fabrication materials are a quoteable menu, not foot-contact, traction, flex-fatigue, skin-safety or skate-performance certification.

## Perforation design policy

Perforations are now parameterized in the concept CAD model (perforation_enabled, perforation_d, perforation_pitch). The current pattern is a visual upper-shell grid and is **not** an engineered ventilation or drainage pattern.

Per material and process, determine:
- minimum supported hole and wall dimensions from supplier/process rules;
- edge distances and whether holes weaken bending or lace/attachment zones;
- cleanability, moisture retention, skin-contact edges, snagging and abrasion;
- fatigue behavior around holes and tear propagation;
- orientation, support removal and powder/resin clearing;
- whether porous geometry is suitable for that part at all.

Do not copy one perforation size into every material. Use material/process-specific presets only after coupon tests and vendor design-rule confirmation.

## Hazardous feedstocks / gas / toxic materials

This project can document high-level material chemistry, hazard classifications, environmental lifecycle and safer manufacturing choices. It will not publish recipes for generating toxic gases or converting hazardous substances into wearable resin.

A polymer matrix, resin encapsulation, adsorption, curing, or immobilization does **not automatically detoxify** a hazardous chemical. Residual contaminants, leaching, volatilization, incomplete curing, degradation products and exposure pathways must be assessed by qualified labs. Before any claim of "stabilized" or "safe," require:
- identity and concentration of each hazardous substance;
- a documented chemical process and validated mass balance;
- analytical testing for residuals, leaching and emissions;
- SDS review and exposure controls;
- independent environmental and toxicological evaluation.

Safer research scope: investigate certified low-emission material systems, recycled polymer feedstocks with traceability, bio-based elastomers, and supplier-supported lifecycle information.

## Documentation references

- Craftcloud Material Guide: https://craftcloud3d.com/en/material-guide
- Craftcloud 3D-printing material guide: https://craftcloud3d.com/en/material-guide/technology/3d-printing
- Craftcloud composites category: https://craftcloud3d.com/en/material-guide/material-group/composites
