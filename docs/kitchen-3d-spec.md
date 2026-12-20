# Adaptive 3D Modular Kitchen Configurator — Architecture & Asset Pipeline Specification

**Selected Feature**: Interactive Modular Kitchen Configurator (over a passive 3D hero).  
**Why Configurator Over 3D Hero**: A 3D hero adds weight to first page load without solving Kavi Interior Designer's primary business problem (converting visitors into qualified work orders). Keeping 0 KB of WebGL on initial page loads while offering an on-demand **Modular Kitchen Configurator** directly supports a high-intent service (`modular-kitchen`), pairs with pre-contact estimation, and transfers selected options into real enquiries.

---

## 1. Three Adaptive Rendering Modes (No User-Agent Sniffing)

Selection relies purely on browser hardware/preference signals + a 1.1-second `requestAnimationFrame` probe + continuous runtime FPS monitoring:

| Mode                        | Trigger Conditions                                                                                                                                       | Graphics Settings                                                                                                                   | Triangle Budget            | Max Asset Budget |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :------------------------- | :--------------- |
| **Mode A (High 3D)**        | Capable WebGL2 + probe &ge; 48 FPS + no reduced-motion/Save-Data                                                                                         | Soft shadows, multi-point studio lighting, `dpr` up to `2.0`                                                                        | **&le; 45,000 tris**       | **&le; 3.0 MB**  |
| **Mode B (Balanced 3D)**    | Mid hardware (`deviceMemory <= 4GB` or `cores <= 4`) or probe 24–47 FPS or auto-downgraded from Mode A (< 26 FPS)                                        | Simplified geometry, `shadows={false}`, `dpr` capped at `1.5`, KTX2 atlas target                                                    | **&le; 15,000 tris**       | **&le; 1.2 MB**  |
| **Mode C (Lightweight 2D)** | WebGL disabled/lost, `prefers-reduced-motion: reduce`, `Save-Data` on, `deviceMemory <= 2GB`, `cores <= 2`, probe < 24 FPS, or manual "Lite mode" toggle | Zero WebGL/Three.js loaded. Interactive architectural 2D elevation + plan visualizer with all layout/colour/estimate options intact | **0 tris (0 KB WebGL JS)** | **&le; 120 KB**  |

- Mode selection is cached per session (`sessionStorage` key `kavi_kitchen_3d_mode_v1`) and exposed with a manual **"Lite mode"** toggle.

---

## 2. Zero-Initial-Weight Lazy Loading & Runtime Hygiene

1. **Deferred Load**: Neither `three`, `@react-three/fiber`, nor `@react-three/drei` is imported anywhere in the initial route bundle. Only `<KitchenLauncher />` (~4 KB UI card) renders until the user taps **"Try the 3D kitchen"**.
2. **Double Dynamic Gate**: Even after tapping the launcher, **Mode C** skips importing `Kitchen3DCanvas`, saving 100% of WebGL JS bandwidth on budget 4G phones.
3. **Render On-Demand (`frameloop="demand"`)**: Canvas executes `0` render loops while idle; redraws only on orbit pointer drag, layout/material selection, or window resize.
4. **Pause Off-Screen & Hidden**: `IntersectionObserver` + `document.visibilitychange` halt updates outside viewport/active tab.
5. **Memory Hygiene & Disposal**: Unmounting explicitly traverses every mesh in the Three.js scene and disposes all geometries, materials, textures, and the WebGL renderer context (`gl.dispose()`).
6. **Context Loss Recovery**: Listening to `webglcontextlost` intercepts driver resets and transitions smoothly into **Mode C** without losing customer selections.

---

## 3. 3D Modeler & GLB Asset Pipeline Requirements

Currently, the 3D scene uses lightweight, clearly labelled **architectural placeholder primitives** (`countertop_slab`, `base_cabinets`, `wall_cabinets`, `loft_cabinets`, `chimney_hood`, `hob_unit`, `sink_unit`) keeping asset download at **0 KB** in dev. When replacing with bespoke `.glb` models:

- **Container & Compression**: Binary `.glb` (glTF 2.0) compressed with **Draco** or **Meshopt** (`EXT_meshopt_compression`).
- **Textures**: Single merged **KTX2** (Basis Universal UASTC/ETC1S) texture atlas per kitchen theme (`<= 1024x1024` for Mode B, `<= 2048x2048` for Mode A).
- **Scale & Origin**: Metric (`1 unit = 1 meter`), center-floor origin `y = 0`, front-facing `+Z`.
- **Required File Names (`public/models/kitchen/`)**:
  - `kavi_kitchen_straight_bal.glb` / `kavi_kitchen_straight_hi.glb`
  - `kavi_kitchen_l_shape_bal.glb` / `kavi_kitchen_l_shape_hi.glb`
  - `kavi_kitchen_u_shape_bal.glb` / `kavi_kitchen_u_shape_hi.glb`
  - `kavi_kitchen_island_bal.glb` / `kavi_kitchen_island_hi.glb`
- **Required Node Names (for dynamic runtime material swapping)**:
  - `cabinet_doors_mesh` (receives chosen Cabinet Finish PBR colour/roughness)
  - `countertop_slab_mesh` (receives chosen Countertop colour/roughness)
  - `carcass_trim_mesh` (handles/plinth/brass profile accents)
  - `appliances_fixed_mesh` (hob, chimney hood, sink steel shader)
