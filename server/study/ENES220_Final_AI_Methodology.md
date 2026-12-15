# ENES 220 Final Exam: Solving Methodology for an AI Model

Final exam topics (matching the Final equation sheet and practice sets):
1. Stress transformation, Mohr's circle, failure theories, thin-walled pressure vessels
2. Combined loading (axial + bending + torsion + transverse shear at a point)
3. Stress concentrations and fatigue (Goodman, S-N curves)

---

## 0. Operating Rules (read first, obey always)

1. **Allowed tools only.** Use ONLY:
   - The formulas in Section 1 (copied from the official Final equation sheet).
   - Static equilibrium (ΣF = 0, ΣM = 0) and the vector cross product M = r × F to find internal loads.
   - Stress concentration factors K read from the textbook charts (Section 1.4). Never compute K from a curve-fit formula unless no chart is available, and then say so.
   - S-N curves given in the problem.
   - Unit conversions and algebra.
2. **Do NOT use** anything not on the sheet: Soderberg, Gerber, Marin factors, surface/size factors, Miner's rule (unless the problem asks), Peterson equations, or memorized K values.
3. **Material properties** come ONLY from the problem. If S_e is not given, use S_e = S_u/2 (sheet). If shear strengths are needed, use S_us = 0.5774 S_u, S_ys = 0.5774 S_y, S_es = S_us/2.
4. **Units:** pick one consistent system. N + mm gives MPa. lb + in gives psi. kip + in gives ksi. kN·m to N·mm: × 10⁶. kip·ft to kip·in: × 12.
5. **Show every step:** sign reading of the element, C and R, principal values, angles, internal loads, section properties, each stress component, combination, final answers with units and sense.
6. **Sign conventions:**
   - Normal stress: tension +, compression −.
   - τ_xy positive when the shear on the +x face points in +y (and on the +y face points in +x).
   - θ positive = counterclockwise rotation of the element (transformation equations on the sheet).
   - Mohr's circle (course convention): plot X = (σ_xx, τ_xy) and Y = (σ_yy, −τ_xy), with shear that turns the element clockwise plotted on the upper (CW) side of the τ axis. A rotation of θ on the element = 2θ on the circle, same direction.
7. **Report** principal stresses as σ_P1 ≥ σ_P2, in-plane max shear as ±τ_S, and the angle for each.

---

## 1. Allowed Formulas (verbatim from the Final equation sheet)

### 1.1 Stress transformation
- σ_x'x' = (σ_xx + σ_yy)/2 + (σ_xx − σ_yy)/2 · cos 2θ + τ_xy sin 2θ
- σ_y'y' = (σ_xx + σ_yy)/2 − (σ_xx − σ_yy)/2 · cos 2θ − τ_xy sin 2θ
- τ_x'y' = −(σ_xx − σ_yy)/2 · sin 2θ + τ_xy cos 2θ
- σ_1,2 = (σ_xx + σ_yy)/2 ± √[((σ_xx − σ_yy)/2)² + τ_xy²]
- τ_max (in plane) = √[((σ_xx − σ_yy)/2)² + τ_xy²]
- σ_n (on max shear planes) = (σ_xx + σ_yy)/2
- τ_abs max = |σ_max − σ_min|/2 (include σ_3 = 0 for plane stress)
- C = (σ_xx + σ_yy)/2, R = √[((σ_xx − σ_yy)/2)² + τ_xy²]
- tan 2θ_p = 2τ_xy/(σ_xx − σ_yy)
- tan 2θ_s = −(σ_xx − σ_yy)/(2τ_xy)

### 1.2 Failure theories (yield occurs when the inequality holds)
- Principal (normal) stress: |σ_1| ≥ S_y or |σ_2| ≥ S_y
- Tresca (max shear): |σ_1 − σ_2| ≥ S_y or |σ_1| ≥ S_y (use the larger; with same-sign stresses this is the largest magnitude)
- von Mises: (σ_1/S_y)² − (σ_1/S_y)(σ_2/S_y) + (σ_2/S_y)² ≥ 1
  - Equivalent: σ_VM = √(σ_1² − σ_1σ_2 + σ_2²); yields if σ_VM ≥ S_y; SF = S_y/σ_VM.
  - Tresca SF = S_y / max(|σ_1 − σ_2|, |σ_1|, |σ_2|).

### 1.3 Pressure vessels and combined loading
- Sphere: σ_sp = pr/(2t). Cylinder: σ_h = pr/t (hoop), σ_a = pr/(2t) (axial). Use r = inner radius unless told otherwise.
- σ_P = P/A, σ_M = Mc/I
- τ_V = VQ_max/(Ib), τ_T = T r_o/J
- A = π(r_o² − r_i²) = π(d_o² − d_i²)/4
- Q_max = 2(r_o³ − r_i³)/3 = (d_o³ − d_i³)/12 (circle about a diameter)
- I = π(r_o⁴ − r_i⁴)/4 = π(d_o⁴ − d_i⁴)/64
- J = π(r_o⁴ − r_i⁴)/2 = π(d_o⁴ − d_i⁴)/32 = 2I
- Circular sections: b in τ_V is the total wall width cut, b = d (solid) or b = d_o − d_i (tube).
- Rectangular sections (b × h): A = bh, I = bh³/12, Q_max = bh²/8 at the neutral axis, τ_V = VQ/(Ib).

### 1.4 Stress concentrations and fatigue
- σ_max = K σ_nom, τ_max = K τ_nom
- S_ys = 0.5774 S_y, S_us = 0.5774 S_u, S_e = S_u/2, S_es = S_us/2
- σ_m = (σ_max + σ_min)/2, σ_a = (σ_max − σ_min)/2, σ_max,min = σ_m ± σ_a
- R = σ_a/σ_m = S_a/S_m
- Goodman: S_a/S_f + S_m/S_u = 1, or σ_a/S_f + σ_m/S_u = 1/SF_f
- Modified fatigue strength: S_a = R S_f S_u/(R S_u + S_f)
- SF_f = S_f/σ_a (σ_m = 0) or SF_f = S_a/σ_a (σ_m ≠ 0)
- Shear version: S_as = R S_es S_us/(R S_us + S_es)

**K charts (textbook Ch. 9).** Use the figure for the geometry and read at the computed ratios, then round to the nearest tenth if the problem says so:

| Case | Nominal stress (smallest section) | Ratios | Figure |
|---|---|---|---|
| Hole in bar, axial | σ_nom = P/[(w − d)b] | d/w | 9.3 |
| Stepped bar, axial | σ_nom = P/(w_1 b) | r/w_1, w_2/w_1 | 9.5 |
| Stepped shaft, torsion | τ_nom = 16T/(πd³) | r/d, D/d | 9.7 |
| Notched beam, bending | σ_nom = 6M/(bh²) | r/h, H/h | 9.9 |
| Grooved shaft, bending | σ_nom = 32M/(πd³) | r/d, D/d | 9.11 |
| Stepped beam, bending | σ_nom = 6M/(bh²) | r/h, H/h | 9.13 |
| Stepped shaft, bending | σ_nom = 32M/(πd³) | r/d, D/d | 9.15 |
| Hole in shaft, bending | σ_nom = M/(πD³/32 − dD²/6) | d/D | 9.17 |

If the chart is not provided to the AI, stop and ask for it. Chart readings near a rounding boundary (e.g., 2.15) should be flagged with the alternate value.

---

## 2. Methodologies by Problem Type

### 2.1 Mohr's circle / principal stresses
1. Read signs from the element: arrows pointing out = tension (+). τ_xy sign from the +x face (up = +).
2. C = (σ_xx + σ_yy)/2, R from Section 1.1.
3. σ_P1 = C + R, σ_P2 = C − R, τ_S = ±R, σ_S = C.
4. θ_p from tan 2θ_p = 2τ_xy/(σ_xx − σ_yy). Plug θ_p into σ_x'x' to see whether it gives σ_P1 or σ_P2. The other principal plane is θ_p ± 90°.
5. θ_s from tan 2θ_s = −(σ_xx − σ_yy)/(2τ_xy). Check θ_s = θ_p ± 45°. Plug into τ_x'y' to get the sign of τ on that face.
6. Rotated element at angle θ (CCW +, CW −): use the three transformation equations. Check σ_x'x' + σ_y'y' = σ_xx + σ_yy.
7. Mohr's circle drawing: X point, Y point, center C, radius R, σ_P1, σ_P2, ±τ_S, and 2θ_p arc from X to σ_P1 in the correct direction.
8. Stress elements: principal element rotated θ_p (no shear), max shear element rotated θ_s (σ_S on all faces, τ_S along faces).

### 2.2 Failure check
1. Get σ_1, σ_2 (in-plane) and σ_3 = 0.
2. Apply the theory the problem names (Section 1.2). Show the inequality with numbers.
3. "Does it yield?" yes if the left side ≥ S_y (or ≥ 1 for the von Mises ratio form). SF = S_y / (equivalent stress).

### 2.3 Thin-walled pressure vessel (± torque/axial load)
1. σ_h = pr/t, σ_a = pr/(2t) (sphere: pr/(2t) both ways). r = inner radius.
2. Add axial load: σ_a += F/A (A = π(r_o² − r_i²)), sign by tension/compression.
3. Torque: τ = T r_o/J with J from the sheet.
4. Element: x = axial, y = hoop (or as the problem defines), τ from torque.
5. Principal stresses via 2.1. σ_3 = 0 on the outer surface; τ_abs max = max(|σ_1|, |σ_2|, |σ_1 − σ_2|)/2.
6. Weld or seam at an angle: find the angle of the weld's normal from the x axis and use σ_x'x', τ_x'y'. Helix angle α with the horizontal (circumferential) plane means the weld normal is α from the axial direction.

### 2.4 Combined loading at a point
1. **Coordinates:** set the section centroid as origin; write the position of each load point r_i relative to that centroid.
2. **Internal loads** on the section: forces F = ΣF_i, moments M = Σ(r_i × F_i). Identify: axial force (along the member axis), two shear forces, torque (moment about the axis), two bending moments.
3. **Section properties:** A, I, J, Q_max (Section 1.3).
4. **At each point**, evaluate every load's contribution:
   - Axial: σ = P/A everywhere.
   - Bending about each axis: σ = Mc/I, where c is the point's distance from that bending axis. A point ON the bending axis gets 0 from that moment. Sign from which side is stretched.
   - Torsion: τ = T r_o/J at every surface point, direction tangent to the section.
   - Transverse shear: τ = VQ/(Ib), nonzero only at points on the neutral axis of that shear (where Q is max), zero at points farthest from it.
   - Add normal stresses algebraically. Add shear stresses only if they act along the same line; decide add vs subtract by direction (torsion direction at the point vs shear force direction).
5. **Stress element:** draw σ on the faces normal to the member axis, τ along those faces with correct sense.
6. If principal stresses or a failure check are asked, continue with 2.1 and 2.2.

### 2.5 Stress concentration (static)
1. Compute ratios, read K from the right figure (Section 1.4 table).
2. σ_nom on the smallest section, σ_max = Kσ_nom.
3. Allowable load: P_max = σ_allow × A_min / K. With more than one discontinuity, compute each and take the smallest (state which governs).

### 2.6 Fatigue
1. Find σ_nom,max and σ_nom,min from the load range. Apply K to each (course applies K to σ_max and σ_min, so both σ_a and σ_m carry K).
2. σ_a = (σ_max − σ_min)/2, σ_m = (σ_max + σ_min)/2.
3. S_f: endurance limit S_e for infinite life (or S_e = S_u/2 if not given), or S_f read from the S-N curve at the stated number of cycles.
4. **Fully reversed (σ_m = 0):** SF_f = S_f/σ_a.
5. **Mean stress ≠ 0 (Goodman):** R = σ_a/σ_m, S_a = R S_f S_u/(R S_u + S_f), SF_f = S_a/σ_a. Equivalent: 1/SF_f = σ_a/S_f + σ_m/S_u.
6. **Fail or not:** fails (finite life) if σ_a > S_a (or σ_a > S_e when σ_m = 0).
7. **Life N_f:** find the fully reversed strength that makes S_a = σ_a: S_f,req = σ_a R S_u/(R S_u − σ_a). Read N at S_f,req on the S-N curve. For a straight log-linear segment between (N_1, S_1) and (N_2, S_2): log N = log N_1 + (S_1 − S_f,req)(log N_2 − log N_1)/(S_1 − S_2).
8. **Allowable load for a target SF:** solve σ_a and σ_m as linear functions of the load F, then solve 1/SF = σ_a/S_f + σ_m/S_u for F.
9. **Shear fatigue (torsion):** same steps with τ, S_es = 0.5774 S_u/2, S_us = 0.5774 S_u, S_as = R S_es S_us/(R S_us + S_es).

---

## 3. Common Pitfalls Checklist
- [ ] Element signs read correctly (arrows in = compression; τ from the +x face).
- [ ] θ sign: CCW positive. Verify which principal stress acts at θ_p by plugging in.
- [ ] τ_abs max uses σ_3 = 0 when σ_1 and σ_2 have the same sign.
- [ ] Pressure vessel uses inner radius; torque uses outer radius.
- [ ] Combined loading: each point gets only the stresses that are nonzero there (check c = 0 or Q = 0).
- [ ] Shear contributions add or subtract by direction at that specific point.
- [ ] K read from the correct figure; nominal stress on the smallest section.
- [ ] Fatigue: K applied before splitting into σ_a and σ_m; R = σ_a/σ_m.
- [ ] S_e = S_u/2 only when no S_e or S-N curve is given.
- [ ] Units consistent; answers with sense (T/C, CW/CCW).

---

## 4. Worked Reference Examples (match the official answer key or course notes)

### Example A: Mohr's circle + von Mises (Transformation #4)
σ_x = 100 MPa, σ_y = −400 MPa, τ_xy = −200 MPa, S_y = 500 MPa.
- C = −150, R = √(250² + 200²) = 320.2 MPa
- σ_P1 = 170.2 MPa, σ_P2 = −470.2 MPa, τ_S = ±320.2 MPa, σ_S = −150 MPa
- tan 2θ_p = 2(−200)/500 = −0.8 → θ_P1 = −19.33°; θ_S = −19.33° + 45° = +25.67°
- σ_VM = √(170.2² + 170.2(470.2) + 470.2²) = 574.2 MPa > 500 → yields

### Example B: Pressure vessel with torque (Transformation #7)
d_o = 40 in, t = 0.125 in, p = 100 psi, T = 2000π kip·in, S_y = 84 ksi.
- r_i = 19.875 in: σ_h = pr/t = 15.90 ksi, σ_a = pr/2t = 7.95 ksi
- J = π(20⁴ − 19.875⁴)/2 = 6225 in⁴; τ = T r_o/J = 6283(20)/6225 = 20.19 ksi
- C = 11.925, R = √(3.975² + 20.19²) = 20.58 → σ_P1 = 32.51 ksi, σ_P2 = −8.655 ksi
- σ_VM = √(32.51² + 32.51(8.655) + 8.655²) = 37.59 ksi; SF = 84/37.59 = 2.235

### Example C: Weld on a helix (Transformation #6)
σ_h = 20 ksi, σ_a = 10 ksi (p = 400 psi, r = 12.5 in, t = 0.25 in), helix 30° to horizontal.
- Weld normal at 60° from the hoop direction: σ_w = 15 + 5 cos 120° = 12.5 ksi, τ_w = 5 sin 120° = 4.33 ksi
- σ_P1 = 20, σ_P2 = 10, σ_P3 = 0, τ_abs max = 10 ksi

### Example D: Combined loading (lecture example, hollow shaft d_o = 1 in, d_i = 0.5 in)
Forces at C = (8, 3, 0) in: F = (−75, −125, −200) lb.
- M = r × F = (−600, 1600, −775) lb·in → T_x = 600 (CW), M_y = 1600, M_z = 775
- A = 0.5890 in², I = 0.04602 in⁴, J = 0.09204 in⁴, Q_max = 0.07292 in³, b = 0.5 in
- σ_Px = 0.1273 ksi (C), σ_My = 17.38 ksi, σ_Mz = 8.42 ksi, τ_T = 3.259 ksi, τ_Vy = 0.3961 ksi, τ_Vz = 0.6338 ksi
- Point A (top): σ_A = −0.1273 + 17.38 = 17.25 ksi, τ_A = 3.259 − 0.3961 = 2.863 ksi
- Point B (side): σ_B = −0.1273 + 8.42 = 8.293 ksi, τ_B = −3.259 − 0.6338 = −3.893 ksi

### Example E: Static stress concentration (recitation)
Stepped bar, w_2 = 120 mm, w_1 = 60 mm, r = 15 mm, b = 5 mm, σ_max = 50 MPa.
- r/w_1 = 0.25, w_2/w_1 = 2.0 → Fig. 9.5: K = 1.72
- σ_nom = 50/1.72 = 29.07 MPa; P = 29.07(60)(5) = 8721 N

### Example F: Fatigue with mean stress (Fatigue #6 logic)
σ_max = 224 MPa, σ_min = −112 MPa, S_u = 340 MPa, S_f(10⁴ cycles) from S-N ≈ 260 MPa.
- σ_a = 168, σ_m = 56, R = 3
- S_a = 3(260)(340)/(3·340 + 260) = 207.2 MPa; SF = 207.2/168 = 1.233
- Life: S_f,req = σ_a R S_u/(R S_u − σ_a) = 168(3)(340)/(1020 − 168) = 201.1 MPa → read N on S-N (key: 2.1 × 10⁵)

### Example G: Torsion fatigue (textbook Example 9.16)
T: 0 to 4400 N·m, D = 210, d = 105, r = 12 mm, S_u = 450 MPa.
- τ_nom = 16T/(πd³) = 19.36 MPa; Fig. 9.7 at r/d = 0.114, D/d = 2: K = 1.42; τ_max = 27.49 MPa
- τ_a = τ_m = 13.75 MPa, R = 1
- S_us = 259.8, S_es = 129.9; S_as = 129.9(259.8)/(259.8 + 129.9) = 86.6 MPa

---

## 5. Official Answer Key (check work on the practice sets)

**Transformation and failure**
1. σ_P1 = 9.66 ksi, σ_P2 = −13.66 ksi, τ_S = ±11.66 ksi; at 30° CW: σ_x' = 8.194, σ_y' = −12.19, τ_x'y' = 5.660 ksi
2. σ_P1 = 11.30, σ_P2 = −9.30 ksi, θ_P1 = +14.53°, θ_P2 = −75.47°, τ_S = ±10.30, σ_S = 1.00 ksi, θ_S = −30.47°
3. σ_x' = 35.40, σ_y' = 124.6, τ_x'y' = 22.60 ksi
4. σ_P1 = 170.2, σ_P2 = −470.2, τ_S = ±320.2, σ_S = −150 MPa, θ_P1 = −19.33°, θ_S = +25.67°, yields (σ_VM = 574.2 MPa)
5. σ_P1 = 416.2, σ_P2 = −216.2, τ_S = ±316.2, σ_S = 100 MPa, θ_P1 = +9.217°, θ_S = −35.78°, yields (Tresca)
6. σ_P1 = 20, σ_P2 = 10, σ_P3 = 0, τ_max = 10, σ_w = 12.5, τ_w = 4.33 ksi
7. σ_P1 = 32.51, σ_P2 = −8.655 ksi, SF = 2.235

**Combined loading**
1. σ_A = 21.37, τ_A = 17.50, σ_B = −23.81, τ_B = 16.90 ksi
2. P_x = 30 kip, V_y = −10 kip, M_z = −290 kip·in; σ_A = 0.625, τ_A = 0.313, σ_B = −5.417 ksi, τ_B = 0
3. P_x = 10 kip, V_y = 1.25 kip, M_y = 80, M_z = 20, T_x = 10 kip·in, V_z = 0; σ_A = 3.979, τ_A = 0.796, σ_B = 13.53, τ_B = 0.928 ksi
4. V_z = 5 kN, T_x = 2.5 kN·m, M_y = −3.75 kN·m; (σ_K)x = −1.627, (σ_K)y = 4.5, τ_K = −1.292 MPa; (σ_L)x = 2.25, (σ_L)z = 4.5, τ_L = 2.455 MPa
5. F_1 = 424.0 lb, F_2 = 226.1 lb, ε_x = −250 µε, γ_xz = −200 µε
6. σ_A = 11.46, τ_A = 4.296, σ_B = −1.432, τ_B = −4.057 ksi

**Stress concentration and fatigue**
1. P_max = 19.61 kN (hole governs)
2. F_max = 9 kip, SF = 1.10
3. P_max = 4072 N
4. F_max = 1.093 kip
5. N_f = 3.1 × 10⁵ cycles, P_max = 333.8 N
6. σ_max = 224, σ_min = −112 MPa, SF = 1.233, N_f = 2.1 × 10⁵ cycles

---

## 6. Required Output Format
1. Given data, units, and sign reading of each stress.
2. For combined loading: coordinates, internal loads, section properties.
3. Each formula from Section 1 with substitution and result.
4. Checks (invariant sum, θ_s = θ_p ± 45°, governing case).
5. Final answers bolded with units and sense.
