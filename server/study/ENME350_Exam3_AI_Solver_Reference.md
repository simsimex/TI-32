# ENME 350 Exam 3: Solver Reference for an AI Model

Paste this whole document into the model's context before asking it ENME 350 circuit questions for practice, homework checking or exam review.

---

## 0. Instructions to the model

You are helping a mechanical engineering student (UMD, ENME 350 Electronics and Instrumentation I, Fall 2026, Dr. Mitchell) study for Exam 3. It is a paper exam.

**Hard rules**

1. On the exam the student has **three double-sided A4 formula sheets** (six sides) and nothing else. Section 2 summarises them. Solve from those formulas; if you need anything else, derive it in the answer.
2. **Method constraints are graded.** If a problem names a method ("use phasors and NODAL ANALYSIS", "starting with the ideal op-amp rules", "use load line analysis", "reflect through the transformer", "use KVL for both loops"), use exactly that method and show its setup. A faster route may be mentioned only as a check.
3. **Show full supporting work and box the final answers.** End each part with a clearly marked final line.
4. **Verify every answer** with something you did not use to derive it (Section 22). State the check.
5. **Concept first.** Define each symbol in plain words before the equation. Then give the numbers.
6. Be concise and structured. No em dashes in prose.
7. A negative answer is meaningful: the true direction or polarity is opposite the one drawn. Never silently flip a sign.
8. For phasor work, **state whether magnitudes are peak or RMS**. Course default: peak, unless the source is labelled RMS (transformer problems often are).
9. Angles in degrees, in (−180°, 180°]. ωt is in radians when evaluating cos(ωt + φ).
10. **Drawing questions** (i–v sketch, load line, Bode plot): describe exactly what to draw, with intercepts, breakpoints, slopes and labelled axes, and give the table of points the drawing comes from.
11. **Units:** capacitor energy ½CV² is in **joules**, never watts.

**Exam 3 scope**

- Cumulative: everything from Exams 1 and 2 (Sections 4 to 11 below).
- New, and the main emphasis: diode circuit i–v sketches and load lines on nonlinear devices; ideal and non-ideal op amps (inverting, non-inverting, summing, difference, integrator, cascaded stages); BJTs (β, emitter resistor, divider bias, load lines); MOSFETs (regions, operating point from characteristic curves, source resistor design); ideal transformers (reflection of R, Z, C, sources; line-loss efficiency); filters (transfer function H(f), dB, cutoff, first-order RC/RL, RLC notch and band-pass, Bode plots); Labs 7 to 10.

**How the Exam 3 example problems ask questions (Section 19 solves every one)**

- Short answers (5 to 15 pts): capacitor energy; sketch a diode network's i–v curve; load line on a given device i–v curve; phasor current divider through a transformer; FET operating point from characteristic curves.
- 20-point problems: derive V_out of a two-op-amp circuit from the ideal rules; phasor NODAL analysis with a dependent source; BJT with an emitter resistor (KVL on both loops); op amp driving a BJT (find V_b, V_e, V_o, i_o); transformer reflection of R and a source, and of a capacitor; series RLC step response; filter H(f), |H| at listed frequencies, and a Bode plot (a 60 Hz notch).
- Homework style since Exam 2: HW17 (BJT, β, load lines from curves), HW18 (MOSFET regions, R_S design), HW19 (non-ideal op amp, ideal op amps with batteries in feedback, finite-A gain), HW20 (integrator), HW21 (RL filter Bode), HW22 (transformers).

---

## 1. Units and arithmetic conventions

- Work in V, mA, kΩ where the circuit uses kΩ: mA × kΩ = V.
- Farads and henries in base units: 10 µF = 10e-6 F, 704 mH = 0.704 H.
- τ: RC (Ω × F = s), L/R (H / Ω = s). µF × kΩ = ms. mH / kΩ = µs.
- ω (rad/s) vs f (Hz): ω = 2πf. Filter problems often give f in Hz: Z_L = j2πfL, Z_C = 1/(j2πfC).
- Keep 4 significant figures in intermediate complex arithmetic; round at the end.
- dB: 20 log₁₀|H| for voltage ratios (not 10 log).

---

## 2. The permitted formula sheets (content)

Sides 1 to 4 are the Exam 2 sheets; sides 5 and 6 are new for Exam 3.

### Sheet side 1: DC fundamentals and methods

- Ohm: v = iR, p = vi = i²R = v²/R. Passive sign convention: current entering + absorbs.
- KCL: Σi_in = Σi_out. KVL: enter − exit + is a rise (+v); enter + exit − is a drop (−v).
- Series: R_s = ΣR. Parallel: 1/R_p = Σ1/R; two: R₁R₂/(R₁+R₂).
- Voltage divider: v_k = v_s R_k / ΣR. Current divider: i₁ = i_s R₂/(R₁+R₂).
- Reduction method: colour nodes; same node pair = parallel; node with exactly two elements = series.
- Nodal: Σ(V_n − V_m)/R = Σ i_injected. Supernode: KCL on the bubble plus V_a − V_b = V_s.
- Mesh: clockwise; ΣR(i_this − i_adj) = Σ v_rises. Current source on outer edge fixes that mesh; shared current source → supermesh + constraint.
- Superposition: V source off → short; I source off → open; dependent sources stay on; never superpose power.
- Source transformation: v_s series R ⇔ i_s = v_s/R parallel R.
- Thévenin: V_th = V_oc; R_th by killing sources, V_oc/I_sc, or a test source (required with dependent sources). Norton: I_N = V_th/R_th.
- Max power: R_L = R_th, P_max = V_th²/(4R_th).
- Wheatstone: balanced when R₁/R₂ = R₃/R₄; V_th = V_s[R₂/(R₁+R₂) − R₄/(R₃+R₄)], R_th = R₁∥R₂ + R₃∥R₄, i_g = V_th/(R_th + R_g).
- Bridge lattice: apply 1 V, R_eq = 1/i.
- Extras: R = ρL/A, C = εA/d, w = ½Cv² = Q²/2C, p = dw/dt, KE = ½mv², derivatives of sin/cos, ∫₀ᵗ e^{−aτ}dτ = (1 − e^{−at})/a.
- Resistor colour code 0 to 9: black, brown, red, orange, yellow, green, blue, violet, grey, white; gold ±5%.

### Sheet side 2: C, L, first order, Labs 1 to 3

| | Capacitor | Inductor |
|---|---|---|
| i–v | i = C dv/dt | v = L di/dt |
| integral | v = (1/C)∫i dt + v(0) | i = (1/L)∫v dt + i(0) |
| energy | ½Cv² | ½Li² |
| DC | open | short |
| continuous | v_C | i_L |
| series | 1/C_eq = Σ1/C | L_eq = ΣL |
| parallel | C_eq = ΣC | 1/L_eq = Σ1/L |

- First order (RC and RL): x(t) = x(∞) + [x(0) − x(∞)] e^{−t/τ}; τ = R_th C or L/R_th, R_th seen after switching.
- 1τ 63.2%, 2τ 86.5%, 3τ 95.0%, 5τ 99.3% of the change.
- Time to reach x₁: t = τ ln[(x(0) − x(∞))/(x₁ − x(∞))].
- τ from data: τ = −t/ln(1 − v/V_f) (rising), τ = −t/ln(v/V₀) (falling).
- Choosing a method table; common mistakes list; ADALM, meters, Labs 1 to 3 (Section 9).

### Sheet side 3: second order, sinusoids, RMS, phasors

- Procedure: t < 0 DC steady state → continuity → initial slope (dv_C/dt = i_C/C, di_L/dt = v_L/L) → x(∞) → characteristic equation → form → constants → check.
- s² + 2αs + ω₀² = 0, s = −α ± √(α² − ω₀²).
- Series RLC: α = R/2L, R_crit = 2√(L/C). Parallel RLC: α = 1/2RC, R_crit = ½√(L/C). ω₀ = 1/√(LC). ζ = α/ω₀.
- Over (α > ω₀): x = x(∞) + A₁e^{s₁t} + A₂e^{s₂t}; A₁ + A₂ = Δ; s₁A₁ + s₂A₂ = x′(0).
- Critical (α = ω₀): x = x(∞) + (B₁ + B₂t)e^{−αt}; B₁ = Δ; B₂ − αB₁ = x′(0).
- Under (α < ω₀): ω_d = √(ω₀² − α²); x = x(∞) + e^{−αt}(D₁cos ω_d t + D₂sin ω_d t); D₁ = Δ; −αD₁ + ω_d D₂ = x′(0).
- Undamped (α = 0): oscillates at ω₀ forever.
- Δ = x(0) − x(∞). Root check: s₁ + s₂ = −2α, s₁s₂ = ω₀².
- Sinusoid v = V_m cos(ωt + φ): f = ω/2π, T = 2π/ω, V_pp = 2V_m.
- Conversions: sin x = cos(x − 90°); −sin x = cos(x + 90°); −cos x = cos(x ± 180°).
- RMS: √[(1/T)∫x² dt]; sine V_m/√2; square ±A → A; triangle A/√3; half-wave sine V_m/2; DC + sine √(V_DC² + V_m²/2); piecewise √(Σx_k²Δt_k/T).
- Phasor: V_m cos(ωt + φ) ↔ V_m∠φ = V_m e^{jφ}. Add in rectangular; multiply/divide in polar. j = 1∠90°, 1/j = −j. d/dt ↔ ×jω.

### Sheet side 4: impedance, AC analysis, AC power, diodes, Labs 4 to 6

- Z_R = R, Z_L = jωL (i lags v 90°), Z_C = 1/(jωC) = −j/(ωC) (i leads v 90°).
- V = IZ; series/parallel like resistors; Y = 1/Z.
- DC: L short, C open. Series resonance ω₀ = 1/√(LC), Z = R.
- Phasor method: sources to +cos phasors → Z at the source ω → any DC method → back to time.
- Different ω: superposition is mandatory; add in the time domain only.
- AC power: P = ½V_mI_m cos θ = V_rms I_rms cos θ, θ = θ_v − θ_i = ∠Z. Q = V_rms I_rms sin θ. S = V_rms I_rms* = ½VI* = P + jQ. pf = cos θ (lagging = inductive). P_R = I_rms²R; L and C absorb no average power.
- Max power: Z_L = Z_th*, P_max = |V_th|²/(8R_th) with peak |V_th|.
- Shockley: i_D = I_S(e^{v_D/(nV_T)} − 1), V_T = kT/q, k = 1.381e-23 J/K, q = 1.602e-19 C. 75 °F = 297.0 K → V_T = 25.6 mV.
- Load line: i_D = (V_S − v_D)/R; iterate v_D = nV_T ln(i_D/I_S + 1). P_D = v_D i_D.
- Diode states: on (V_F, check i_D > 0), off (open, check −BDV < v_AK < V_F), reverse breakdown (BDV, cathode +, check reverse current > 0).
- Rectifiers: half-wave peak V_p − V_F; bridge V_p − 2V_F; ripple ΔV ≈ V_peak/(fRC).
- Labs 4 to 6 (Section 9).

### Sheet side 5: op amps, BJTs, MOSFETs

- Ideal op amp with negative feedback: i₊ = i₋ = 0; v₋ = v₊. Method: find v₊, set v₋ = v₊, KCL at the − node, solve.
- Inverting: −(R_f/R_in)v_in. Non-inverting: (1 + R_f/R₁)v₊. Follower: v_in. Summing: −R_f Σ(v_k/R_k). Difference (matched ratios): (R₂/R₁)(v₂ − v₁). Integrator: −(1/RC)∫v_in dt + v_out(0). Differentiator: −RC dv_in/dt.
- Signals on both pins: superposition of inverting and non-inverting parts. Cascaded stages multiply (ideal outputs do not load).
- Battery in the feedback path: no current flows, so v_out = v₋ ± battery and resistors in that path drop 0 V.
- Non-ideal: R_in between inputs, output A(v₊ − v₋) behind R_out. Finite gain G = A/(1 + Aβ), β = R₁/(R₁ + R_f). Comparator: ±V_sat.
- Output swing limited to about 1 to 1.5 V inside each rail (741); beyond that it clips.
- BJT (NPN): i_C = βi_B, i_E = (β+1)i_B, α = β/(β+1). Cutoff v_BE < 0.5 V; active v_BE ≈ 0.7 V and v_CE > 0.2 V; saturation v_CE ≈ 0.2 V.
- BJT procedure: base-loop KVL → i_B; i_C = βi_B; collector-loop KVL → v_CE, v_out; check v_CE > 0.2 V.
- Emitter resistor: V_E = (β+1)i_B R_E; i_B = (V_BB − 0.7)/[R_B + (β+1)R_E].
- Divider bias: V_BB = V_CC R₂/(R₁+R₂), R_B = R₁∥R₂.
- BJT load lines: input i_B = (V_in − v_BE)/R_B; output i_C = (V_CC − v_CE)/R_C. β = Δi_C/Δi_B in the flat region.
- MOSFET (NMOS): i_G = 0. Cutoff v_GS ≤ V_to; saturation v_DS ≥ v_GS − V_to: i_D = K(v_GS − V_to)²; ohmic: i_D = K[2(v_GS − V_to)v_DS − v_DS²]. K = (W/L)(KP/2) (check the course definition).
- FET procedure: V_G from the gate divider; assume saturation; v_GS = V_G − i_D R_S; solve the quadratic, keep v_GS > V_to; check v_DS ≥ v_GS − V_to.
- FET design for a given i_D: v_GS = V_to + √(i_D/K), V_S = V_G − v_GS, R_S = V_S/i_D.
- FET load line from curves: v_DS = V_DD − i_D R_D; intercepts (0, V_DD/R_D) and (V_DD, 0); cross with the curve for the given v_GS.
- Problem type → method table.

### Sheet side 6: diode i–v sketches, transformers, filters, Bode, Labs 7 to 10

- Circuit i–v sketch: find breakpoints (each diode reaching 0.7 V), straight segments between them, i = 0 where all diodes are off; slope 1/R_eq.
- Transfer characteristic v_out(v_in): breakpoints, linear regions, check one point per region.
- Load line on any nonlinear device: Thévenize the rest; intercepts (V_th, 0) and (0, V_th/R_th); operating point at the crossing.
- Ideal transformer, a = N₁/N₂: V₁/V₂ = a, I₁/I₂ = 1/a, no power loss. Dots at the same end: in phase.
- Reflect secondary → primary: Z, R, L × a²; **C ÷ a²**; V × a; I ÷ a. Primary → secondary: the inverse.
- Power line (1:a then a:1): R_line reflects as R_line/a². Efficiency η = R_L,eq/(R_L,eq + R_line,eq), same side.
- H(f) = V_out/V_in; |H|_dB = 20 log|H|; cutoff f_B where |H| = |H|max/√2 (−3 dB).
- First order: RC low-pass (output across C) and RL low-pass (output across R): 1/(1 + jf/f_B). High-pass (across R in RC, across L in RL): (jf/f_B)/(1 + jf/f_B). f_B = 1/(2πRC) or R/(2πL).
- Low-pass: 0 dB then −20 dB/decade; high-pass: +20 dB/decade then 0 dB; phase ∓45° at f_B.
- Filter followed by a non-inverting gain A: H = A·H_filter (passband at 20 log A dB).
- RLC: f₀ = 1/(2π√(LC)). Output across R (series): band-pass. Output across a series LC to ground: notch. Output across C: 2nd-order low-pass. Across L: 2nd-order high-pass.
- Notch: H = jX/(R + jX) with X = ωL − 1/(ωC). Band-pass: H = R/(R + jX). Bandwidth B = R/(2πL), Q = f₀/B.
- Bode by hand: derive H, find f_B or f₀, table of f, |H|, dB, ∠H; asymptotes first; log₁₀(f) axis.
- Envelope detector: f_c = 1/(2πRC); f_beat = |f₂ − f₁|; requires f_beat ≪ f_c ≪ carrier.
- Labs 7 to 10 (Section 20).

---

## 3. Reading circuits correctly

### Nodes
A node is one continuous stretch of wire. List every element by the two nodes it touches; that list decides series and parallel. A wire diagonal is a wire, not a component.

### Switches in transient problems
- Draw **two circuits**: t < 0 (switch in its old position, DC steady state) and t > 0.
- "Closed for a long time" means DC steady state: C open, L short.
- A switch that opens can leave an L or C in a loop with no source: a source-free response.
- Two L (or C) branches that the switch separates into independent loops each get their own τ.

### Diodes
- Triangle points from anode to cathode; the bar or the stripe on the real part is the cathode.
- Zener drawn with a bent bar; its breakdown voltage (BDV) appears only for current flowing cathode to anode.
- "−V_dd = 24 V" style labels: read the sign carefully. If the problem says V_dd is effectively −24 V, the node is at −24 V.

### AC circuits
- Source given as sin, or with a minus sign: convert to +cos before writing the phasor.
- Element values may be given as L and C, or already as impedances (j5 Ω, −j10 Ω). If given as impedances, ω is already applied.
- "Designed for ω = 55 rad/s" means use that ω in every impedance.

---

## 4. RL and RC first order (worked)

### 4.1 Time to reach a current (HW9 pattern)
12 V source, switch closes at t = 0 onto R = 4 kΩ in series with L = 20 mH (i_L(0) = 0).

1. Initial: i_L(0) = 0 (continuity, inductor current cannot jump).
2. Final: L is a short, i(∞) = 12 V / 4 kΩ = 3 mA.
3. τ = L/R = 0.02/4000 = 5 µs.
4. i(t) = 3 − 3e^{−t/5µs} mA.
5. Time to 2 mA: t = τ ln[(0 − 3)/(2 − 3)] = 5 µs × ln 3 = **5.49 µs**.

Check: at t = 5.49 µs, 3(1 − e^{−1.0986}) = 3(1 − 0.3333) = 2.000 mA.

### 4.2 Switch opens, inductor discharges
Before t = 0 the inductor carries I₀ (DC: L short). After opening, it discharges through the resistance it now sees, R_th: i(t) = I₀e^{−t R_th/L}. The voltage across the inductor can jump (and reverse sign). Find it from v_L = −i R_th at t = 0⁺.

### 4.3 Two inductors, two loops (HW9 #3 pattern)
After the switch, if each inductor sits in its own loop with its own resistance, solve each independently: i₁(t) with τ₁ = L₁/R₁, i₂(t) with τ₂ = L₂/R₂. At t = 0 each current equals its pre-switch DC value.

---

## 5. Second-order circuits (worked)

### 5.1 Damping from the roots (HW10 #1)
Series RLC, R = 35 Ω, L = 2 H, C = 0.25 F.

- Characteristic equation: s² + (R/L)s + 1/(LC) = s² + 17.5s + 2 = 0.
- α = R/2L = 8.75 s⁻¹, ω₀ = 1/√(0.5) = 1.414 rad/s. α > ω₀.
- s = −8.75 ± √(76.5625 − 2) = −8.75 ± 8.635.
- **s₁ = −0.115 s⁻¹, s₂ = −17.385 s⁻¹: real, distinct, negative → overdamped.**

Check: s₁ + s₂ = −17.5 = −2α; s₁s₂ = 2.000 = ω₀².

### 5.2 Full response, three damping cases (HW10 #2)
V₁ = 28 V, R₁ in series with L₁ = 1 H feeding a node with C₁ = 0.25 F to ground and R₂ = 1 Ω to ground through a switch. Switch closed for a long time, opens at t = 0.

**t < 0:** L short, C open. Current flows V₁ → R₁ → L → R₂.
i_L(0) = 28/(R₁ + 1), v_C(0) = i_L(0) × R₂ = 28/(R₁ + 1).

**t > 0:** R₂ removed, series RLC: V₁, R₁, L₁, C₁. i_L = C dv_C/dt.
- v_C(∞) = 28 V, i_L(∞) = 0.
- dv_C/dt(0⁺) = i_L(0)/C = 4 i_L(0).
- s² + R₁s + 4 = 0 → ω₀ = 2, α = R₁/2.

| R₁ | i_L(0), v_C(0) | Roots | Case |
|---|---|---|---|
| 5 Ω | 4.667 A, 4.667 V | −1, −4 | over |
| 4 Ω | 5.6 A, 5.6 V | −2, −2 | critical |
| 1 Ω | 14 A, 14 V | −0.5 ± j1.936 | under |

**R₁ = 5 Ω:** A₁ + A₂ = 4.667 − 28 = −23.333; −A₁ − 4A₂ = 18.667 → A₂ = 1.556, A₁ = −24.889.
v_C = 28 − 24.89e^{−t} + 1.556e^{−4t} V; i_L = 0.25 v_C′ = 6.222e^{−t} − 1.556e^{−4t} A.

**R₁ = 4 Ω:** B₁ = 5.6 − 28 = −22.4; B₂ − 2B₁ = 22.4 → B₂ = −22.4.
v_C = 28 − 22.4(1 + t)e^{−2t} V; i_L = 5.6(1 + 2t)e^{−2t} A.

**R₁ = 1 Ω:** ω_d = √(4 − 0.25) = 1.936. D₁ = 14 − 28 = −14; −0.5D₁ + 1.936D₂ = 56 → D₂ = 25.30.
v_C = 28 + e^{−0.5t}(−14cos 1.936t + 25.30 sin 1.936t) V; i_L = e^{−0.5t}(14cos 1.936t + 3.615 sin 1.936t) A.

Checks: each i_L(0) reproduces the table; each v_C → 28 V; roots satisfy sum and product rules. These were confirmed against a numerical ODE simulation.

### 5.3 Finding x′(0) in general
Draw the t = 0⁺ circuit with C replaced by a voltage source v_C(0) and L by a current source i_L(0). Solve that resistive circuit for i_C(0⁺) or v_L(0⁺). Then dv_C/dt = i_C/C, di_L/dt = v_L/L.

---

## 6. Sinusoids, RMS and phasors (worked)

### 6.1 Signal parameters (HW11 #2)
v(t) = 50cos(30t + 10°) V.
- Amplitude V_m = 50 V.
- ω = 30 rad/s, f = 30/2π = **4.775 Hz**, T = 2π/30 = **0.2094 s**.
- v(0.25): 30 × 0.25 = 7.5 rad = 429.72°; 429.72 + 10 = 439.72° → 79.72°; 50cos(79.72°) = **8.92 V**.

### 6.2 RMS from a plotted waveform (HW11 #3 pattern)
Steps: find one period T; square each segment; integrate x² over the period (rectangles: x²Δt; ramps from a to b: Δt(a² + ab + b²)/3); divide by T; square root.
Example: 2 A for 1 s, then −1 A for 2 s (T = 3 s): I_rms = √[(4·1 + 1·2)/3] = **√2 = 1.414 A**.

### 6.3 Complementary solution dies out (HW11 #1)
Complete response = natural (complementary) part with e^{−αt} or e^{−t/τ} + forced (particular) sinusoid at the source frequency. After about 5 time constants the natural part is below 1% of its start, leaving only the steady sinusoid. Phasor analysis computes only that steady-state part.

### 6.4 Time to phasor (HW12 #1)
| Signal | +cos form | Phasor |
|---|---|---|
| 25cos(4t − 10°) V | same | **25∠−10° V** |
| −6sin(10t + 60°) A | 6cos(10t + 150°) | **6∠150° A** |
| 100sin(20t − 60°) V | 100cos(20t − 150°) | **100∠−150° V** |
| −10cos(15t + 20°) A | 10cos(15t − 160°) | **10∠−160° A** |

### 6.5 Adding sinusoids (HW12 #2)
1. 4cos(30t + 20°) − 5cos(30t − 30°): (3.759 + j1.368) − (4.330 − j2.500) = −0.571 + j3.868 = 3.910∠98.4° → **3.910cos(30t + 98.4°)**.
2. 50sin(20t) + 25cos(20t − 40°): −j50 + (19.151 − j16.070) = 19.151 − j66.070 = 68.79∠−73.84° → **68.79cos(20t − 73.8°)**.
3. 10sin(300t) + 15cos(300t + 60°) − 5sin(300t − 30°): −5sin(300t − 30°) = 5cos(300t + 60°). Sum: −j10 + (7.5 + j12.990) + (2.5 + j4.330) = 10 + j7.321 = 12.39∠36.2° → **12.39cos(300t + 36.2°)**.

Quadrant rule: in (1) the real part is negative, so the angle is 180° − 81.6° = 98.4°, not −81.6°.

### 6.6 Products and quotients (HW12 #3)
5sin(80t − 140°) = 5cos(80t − 230°) = 5∠130°.
1. (6∠40°)(5∠130°) = **30∠170° = 30e^{j170°}**.
2. (4∠40°)/(5∠130°) = **0.8∠−90° = 0.8e^{−j90°}**.

---

## 7. Impedance and AC circuit analysis (worked)

### 7.1 Input impedance (HW13 #1 pattern)
R = 10 Ω in series with (L = 0.5 H ∥ C = 10 mF), ω = 10 rad/s.
- Z_L = j(10)(0.5) = j5 Ω. Z_C = 1/(j·10·0.01) = −j10 Ω.
- Parallel: (j5)(−j10)/(j5 − j10) = 50/(−j5) = j10 Ω.
- **Z_in = 10 + j10 = 14.14∠45° Ω** (inductive).
Work from the far end toward the terminals; add in rectangular, divide in polar.

### 7.2 v(t) and i(t) in a series RLC (HW13 #2 pattern)
v₁ = 10cos(4t) V, R = 2 Ω, L = 0.5 H, C = 0.25 F in series.
- Z_L = j2, Z_C = 1/(j·4·0.25) = −j1. Z = 2 + j1 = 2.236∠26.57° Ω.
- I = 10∠0° / 2.236∠26.57° = **4.472∠−26.57° A → i(t) = 4.472cos(4t − 26.57°) A**.
- V_R = 8.944∠−26.57°, V_L = 8.944∠63.43°, V_C = 4.472∠−116.57° V → v_C(t) = 4.472cos(4t − 116.57°) V.

KVL check in rectangular: (8 − j4) + (4 + j8) + (−2 − j4) = 10 + j0 = V₁. ✓

### 7.3 Superposition with different frequencies (HW13 #3 pattern)
5 V DC + 10cos(2t) V in series with R = 5 Ω and L = 2.5 H.
- DC alone (ω = 0, L short): i′ = 5/5 = 1 A.
- AC alone: Z = 5 + j5 = 7.071∠45° Ω → I″ = 1.414∠−45° A.
- **i(t) = 1 + 1.414cos(2t − 45°) A.** Add in time, never as phasors.

### 7.4 Nodal and mesh with phasors
Identical to DC, but every R becomes Z and every source a phasor. Write KCL with (V_a − V_b)/Z. Solve the linear system with complex arithmetic (Cramer's rule or substitution). Keep each coefficient in rectangular form.

### 7.5 Thévenin with phasors
V_th = open-circuit phasor voltage; Z_th = impedance looking in with sources killed (or V_oc/I_sc). Max average power to Z_L = Z_th*.

---

## 8. AC power (worked)

v = 100cos(ωt) V across Z = 30 + j40 = 50∠53.13° Ω.
- I = 100∠0°/50∠53.13° = 2∠−53.13° A (peak).
- P = ½(100)(2)cos 53.13° = **60 W**. Check ½I_m²R = ½(4)(30) = 60 W. ✓
- Q = ½(100)(2)sin 53.13° = **80 VAR**. |S| = 100 VA. pf = 0.6 **lagging** (inductive, current lags).
- Using RMS: V_rms = 70.71 V, I_rms = 1.414 A, P = 70.71 × 1.414 × 0.6 = 60 W. Same answer; never mix ½ with RMS.

---

## 9. Diodes (worked)

### 9.1 Shockley equation (HW14 #2)
75 °F → (75 − 32)(5/9) + 273.15 = 297.04 K. V_T = (1.381e-23)(297.04)/(1.602e-19) = **25.60 mV**. I_S = 1e-9 A, n = 1.

| v_D | v_D/V_T | i_D |
|---|---|---|
| 0.60 V | 23.44 | **15.1 A** |
| 0.70 V | 27.35 | **753 A** |
| 0.75 V | 29.30 | **5309 A** |

Observation: the current grows exponentially; each +59 mV multiplies it by 10 (n = 1). Expected from Shockley, but the magnitudes are unrealistic because I_S = 1 nA is very large for silicon (typical about 1e-14 A) and a real diode has series resistance that limits current.

### 9.2 Load line and operating point (HW14 #3 pattern)
V_S = 5 V, R = 1 kΩ, I_S = 1e-14 A, n = 1, V_T = 25.6 mV.
- Load line: i_D = (5 − v_D)/1 kΩ. Intercepts (0 V, 5 mA) and (5 V, 0 mA).
- Iterate: v_D = 0.7 → i_D = 4.300 mA → v_D = 0.02560 ln(4.3e-3/1e-14) = 0.6857 V → i_D = 4.314 mA → v_D = 0.6858 V. Converged.
- **Q point: v_D = 0.686 V, i_D = 4.31 mA. P_D = 0.6858 × 4.314 mA = 2.96 mW.**

### 9.3 Single diode: assume and check (HW15 #1 pattern)
10 V source, 1 kΩ, diode (FBV 0.7 V) forward in the loop.
- Assume on: v_D = 0.7, i_D = (10 − 0.7)/1 k = 9.3 mA > 0. ✓ Consistent.
- Assume off: i_D = 0, so v_D = 10 V > 0.7 V. ✗ It would conduct.
- **On is correct: v_D = 0.7 V, i_D = 9.3 mA.**
If a resistor value changes (25 Ω → 50 Ω type questions), redo both checks; the state can change when a divider drops the open-circuit v_AK below 0.7 V.

### 9.4 Two Zener diodes, all states (diode homework pattern)
18 V → R₁ = 4.5 kΩ → node A → D1 (cathode at A, anode at X) → node X. D2 cathode at X, anode at ground. X → R₂ = 2.5 kΩ → −24 V. FBV 0.7 V; BDV D1 = 7.5 V, D2 = 5 V.
I₁ = (18 − V_A)/4.5k down through R₁ and into D1 (reverse direction for D1). I₂ = (V_X + 24)/2.5k. KCL at X: I_D2,rev = I₁ − I₂.

| D1 | D2 | Result | Valid? |
|---|---|---|---|
| Reverse | Reverse | V_X = 5, V_A = 12.5; I₁ = 1.222 mA, I₂ = 11.6 mA; I_D2,rev = −10.38 mA | ✗ |
| **Reverse** | **Forward** | V_X = −0.7, V_A = 6.8; **I₁ = 2.489 mA, I₂ = 9.32 mA**; I_D2,fwd = 6.83 mA > 0 | **✓** |
| Forward | Reverse | V_A = 4.3; I_D1,fwd = −I₁ = −3.04 mA | ✗ |
| Forward | Forward | V_A = −1.4; I_D1,fwd = −4.31 mA | ✗ |
| Forward | Off | I₁ = I₂ → V_A = −9.45; I_D1,fwd = −6.10 mA | ✗ |
| Reverse | Off | I₁ = I₂ → V_X = −11.68; D2 sees 11.68 V forward | ✗ |
| Off | Off | V_A = 18, V_X = −24; D1 sees 42 V reverse > 7.5 | ✗ |
| Off | Reverse | V_A = 18, V_X = 5; D1 sees 13 V reverse > 7.5 | ✗ |
| Off | Forward | V_A = 18, V_X = −0.7; D1 sees 18.7 V reverse > 7.5 | ✗ |

### 9.5 Diode + Zener with a load (pattern)
10 V battery, forward diode on top, 2 kΩ then 5 V Zener (cathode toward R) between rails, output across the rails, open circuit.
KVL: 10 − 0.7 − 2000 I − 5.0 − 0.7 = 0 → **I = 1.8 mA, V_O = 8.6 V**. Zener check: 8.6 V across R + Zener > 5 V, so it breaks down. ✓

### 9.6 Two-node resistor network with one diode (Pre-Lab 7)
5 V → 100 Ω → V₁ → 100 Ω → ground; 5 V → 2.2 kΩ → V₂ → 470 Ω → ground; diode V₁ → V₂ (FBV 0.6 V).
- Open-circuit: V₁ = 2.50 V, V₂ = 0.88 V → v_AK = 1.62 V → on.
- KCL with V₂ = V₁ − 0.6: (5 − 2V₁)/100 + (5.6 − V₁)/2200 = (V₁ − 0.6)/470 → **V₁ = 2.38 V, V₂ = 1.78 V, i_D = 2.33 mA**.
- Swap 2.2 kΩ and 470 Ω: V₂ = 4.12 V > V₁ = 2.50 V → **off, i_D = 0**.

---

## 10. Lab knowledge (Labs 1 to 6)

### Hardware and Scopy
- Scope inputs are differential; 1− and 2− go to ground.
- Signal Generator amplitude is peak-to-peak. Offset shifts DC. 0 to 5 V square wave = amplitude 5 V, offset 2.5 V.
- Power Supply tool: V+ and V−, click Enable. Voltmeter tool: DC mode for steady readings.
- W1 output resistance about 50 Ω; it adds to any series R and sags the source under heavy load.
- Export data: Oscilloscope settings → Export → CSV. Print button gives only a picture.
- Breadboard: 5 holes in a numbered column are one node; rails run the length.

### Lab 4 (RC transients)
τ = time to 63.2% of a rise or to 36.8% on a decay. τ = −t/ln[(v − v_∞)/(v₀ − v_∞)]. Compare with RC. Square wave period must be well over 10τ to see full charging.

### Lab 5 (second-order RLC, square wave input)
Example set: L = 1 mH, C = 0.047 µF and 0.1 µF in series = 0.032 µF.
- ω₀ = 1/√(1e-3 × 3.2e-8) = 176,800 rad/s, f₀ = 28.1 kHz.
- R_crit = 2√(L/C) = 353.6 Ω.
- R = 1 kΩ: overdamped. R = 23.5 Ω: underdamped, f_d ≈ 28.1 kHz, peak spacing ΔT ≈ 35.6 µs.
- Measured ΔT is usually longer and the ringing decays faster than predicted because the generator's 50 Ω and the coil resistance add to R. The pot setting at critical damping is usually below 353.6 Ω for the same reason.
- R_eff from a divider: R_eff = 100(5 − V₁₀₀)/V₁₀₀.

### Lab 6 (RLC phasors)
- Gain magnitude = V_out,pp / V_in,pp.
- Phase = 360° × Δt / T, with Δt between matching zero crossings. Output later than input → negative phase (lags).
- Current phasor = V_R / R (in phase with V_R).
- Compare measured magnitude and phase with the phasor calculation at the same ω = 2πf.

### Lab 7 / diodes in the lab
- 1N4001 forward drop about 0.55 to 0.65 V at mA currents.
- i–v from a series resistor: i_D = (CH1 − CH2)/R, plot against v_D = CH2.
- Half-wave rectifier peak is about 0.6 V below the source peak.
- Filter capacitor: ripple ≈ V_peak/(fRC) only when RC is much longer than the period. With 1 kΩ at 60 Hz (T = 16.7 ms), 10 µF (RC = 10 ms) measured about 0.9 V of ripple; 47 µF (RC = 47 ms) about 0.27 V.

---

## 11. Past Midterm 2 problems: types, methods and answers

Answers marked "key" come from the instructor's posted solutions. Ones marked ✓ were re-derived here and agree.

### 11.1 Reading a phasor diagram (Spring 2026 #1)
A network drives Z₁ in series with Z₂ ∥ Z₃. The diagram shows V₂, I₂ and I₃ as arrows on Re/Im axes.
- Read each arrow tip as a + jb from the grid, then convert to polar. I₃ tip at (4, 4) → I₃ = 4 + j4 = **5.657∠45° A** (key: "none of the above").
- Z₂ = V₂ / I₂ (both read off the diagram). Key: **Z₂ = 1.789∠26.25° Ω**.
- Element type from the angle of Z: 0° → R only; +90° → L only; −90° → C only; between 0° and +90° → R and L (series **or** parallel both give a positive angle); between 0° and −90° → R and C. Key for Z₂ at +26.25°: **R and L in series, and R and L in parallel** (both).
- Drawing a phasor diagram (Fall 2023 #1b): one arrow per phasor from the origin, length = magnitude, angle measured counter-clockwise from +Re; label each.

### 11.2 Load line with symbols (Spring 2026 #2)
Loop: v_s, R_s, diode, R_B, and a second source v_B opposing v_s.
KVL: v_s − i_D R_s − v_D − i_D R_B − v_B = 0 → i_D = (v_s − v_B − v_D)/(R_s + R_B).
- v_D intercept (i_D = 0): **x = v_s − v_B**. i_D intercept (v_D = 0): **y = (v_s − v_B)/(R_s + R_B)** (key ✓).
- Comparing load lines (Fall 2025 #1c): same source, so same v_D intercept; i_D intercept = V_S/R. The **steeper** line (larger current intercept) has the **smaller** R. Lines meeting the axis at 10 V with intercepts 10 mA and 5 mA → R₁ = 1 kΩ < R₂ = 2 kΩ (key: R₁ < R₂ ✓).

### 11.3 First-order "derive the governing equation"
**Spring 2026 #3:** 5 V through 25 kΩ, 100 kΩ across C = 10 µF; switch moves to add another 100 kΩ and disconnect the source.
- Before: C open, divider: V_C = 5 × 100/125 = **4 V** ✓.
- After: C sees 100 kΩ ∥ 100 kΩ = 50 kΩ. KCL at the capacitor node: C dV_C/dt + V_C/50k = 0 → **dV_C/dt + 2V_C = 0** ✓, **τ = 0.5 s** ✓.
- General form: KCL at the capacitor node (or KVL around the inductor loop), write i_C = C dv/dt, collect terms: dx/dt + x/τ = forcing. Read τ from the coefficient.

**Fall 2023 #1a:** 5 V, R₁ = 2 Ω, R₂ = 3 Ω; switch closed connects R₃ = 6 Ω ∥ C = 2 µF.
- Before: R₂ ∥ R₃ = 2 Ω, V_C = 5 × 2/(2 + 2) = 2.5 V, w = ½(2µ)(2.5²) = **6.25 µJ** ✓.
- After opening: C discharges through R₃ only: τ = 6 × 2µ = **12 µs = 0.012 ms** ✓. Equation: dV_C/dt + V_C/(12 µs) = 0.

**Spring 2024 #1b:** 30 mA source with 80 kΩ, switch, 20 kΩ to the node with 60 kΩ and 400 nF.
- Before: 80 kΩ vs (20 k + 60 k) = 80 kΩ splits 30 mA equally: 15 mA × 60 kΩ = **900 V** ✓; w = ½(400n)(900²) = **0.162 J** ✓.
- After: the 20 kΩ dangles, so C sees 60 kΩ only: τ = 60k × 400n = **24 ms**. The posted key says 2.4 µs; that does not match these values. Show the work and state 24 ms, noting the discrepancy.

### 11.4 RL time constants and curves
- **Spring 2023 #1a:** before: 5 V / (10 + 5) Ω = **0.333 A**. After closing (R₁ ∥ R₂ = 3.33 Ω, + R₃ = 8.33 Ω): **0.6 A**, τ = 1 mH / 8.33 Ω = **0.12 ms** ✓.
- **Spring 2022 #1a:** 3 A source, 1 kΩ; closed switch shorts 2 kΩ: i_L = **3 A**. Open: L in series with 2 kΩ, parallel 1 kΩ: i_L = 3 × 1k/3k = **1 A**, τ = 10 mH / 3 kΩ = **3.33 µs** ✓.
- **Curve picking (Fall 2025 #1a):** switch closes on series RL. v_L jumps to V_S then decays exponentially to 0 (curve that starts high and decays). i_L starts at 0 and rises exponentially to V_S/R (concave down, flattening). Key: v_L = curve 5, i_L = curve 2.

### 11.5 Ohm's law with a given impedance (Fall 2025 #1b)
I = 30∠0° V / 55∠−21° kΩ = **0.545∠21° mA = 545∠21° µA** ✓. Divide magnitudes, subtract angles: 0° − (−21°) = +21°.

### 11.6 Second order: critical R, resonance, governing equation
- **Spring 2024 #1a (parallel RLC, 4 µF, 2.5 mH):** R = ½√(L/C) = ½√(625) = **12.5 Ω** ✓; f₀ = 1/(2π√(LC)) = **1.59 kHz** ✓.
- **Spring 2022 #1b:** 15 V, 3 kΩ, 3 kΩ shunt, then series 100 nF and 100 mH. Thévenin to the LC: 1.5 kΩ. Series RLC: α = 1500/0.2 = 7500 s⁻¹, ω₀ = 1/√(1e-8) = 10,000 rad/s. α < ω₀ → **underdamped** ✓.
- **Spring 2023 #1b (L from V_s to node V; R and C from V to ground):** KCL at V: (1/L)∫(V_s − V)dt = V/R + C dV/dt. Differentiate: V″ + (1/RC)V′ + V/(LC) = V_s/(LC). **α = 1/(2RC), ω₀ = 1/√(LC), f(t) = V_s(t)/(LC).**
- **Fall 2023 #3 (2 A source ∥ C ∥ L, switch adds R to a 10 V source):** before: C open, L short: **V_C = 0, i_L = 2 A**. KCL with V_C = L di_L/dt: LC i_L″ + (L/R)i_L′ + i_L = 2 + 10/R. Particular (DC) solution: **i_Lp = 2 + 10/2 = 7 A**. α = 1/(2RC) = 250,000, ω₀ = 10⁶, ζ = 0.25 → **underdamped** ✓.

Governing-equation recipe: pick the node or loop; write KCL/KVL with i_C = C dv/dt and v_L = L di/dt (use ∫ for the other); differentiate to remove integrals; divide by the coefficient of the second derivative; match to x″ + 2αx′ + ω₀²x = f(t). The particular solution for a DC forcing is x_p = f/ω₀² (the DC steady-state value).

### 11.7 Phasor circuits with a hidden resonance (Fall 2025 #2)
I_s = 1cos(50t) A into 200 Ω then L₁ = 4 H to ground at node V_a; V_a → 100 Ω → L₂ = 1 H ∥ C₁ to ground. Given: no current in the 100 Ω for all time.
- No current in the 100 Ω → no voltage across it → the L₂ ∥ C₁ node also sits at V_a, and i₂ + i₃ = 0. All of I_s goes through L₁: **i₁ = 1∠0° A**.
- V_a = j(50)(4)(1) = **200∠90° V**. i₂ = V_a/(j50) = **4∠0° A**, i₃ = **−4∠0° A** ✓.
- i₂ + i₃ = 0 means L₂ and C₁ are at resonance: ω² = 1/(L₂C₁) → **C₁ = 1/(2500 × 1) = 0.0004 F** ✓.

### 11.8 Series L–R–C with a sine source (Fall 2023 #1b)
V_in = 1sin(10⁵t) = 1∠−90° V; Z_L = j200, R = 100, Z_C = 1/(j·10⁵·10⁻⁷) = −j100. Total Z = 100 + j100 = 141.4∠45°.
- i = 1∠−90°/141.4∠45° = **7.07∠−135° mA** ✓.
- V₁ (after L) = i(R + Z_C) = **1∠180° = −1 V** ✓. V₂ (across C) = i(−j100) = **0.707∠135° V** ✓.

### 11.9 Phasor nodal and mesh with dependent sources (Spring 2024 #3, Spring 2023 #2, Spring 2022 #2)
- Convert every element to Z at the source ω. Write the controlling variable of each dependent source (0.02V₂, 10i₁, 0.2V_o) in terms of the unknown node voltages or mesh currents, then substitute.
- Nodal: one KCL per unknown node, (V_a − V_b)/Z. A dependent current source enters KCL as its expression. A dependent voltage source between nodes → supernode.
- Mesh: one KVL per mesh; a current source on an outer branch fixes that mesh current; a shared current source → supermesh.
- Mixed sin and cos sources at the same ω: convert both to +cos phasors (0.1sin(10t) = 0.1∠−90°).
- Posted answers: Spring 2024 #3 (V_in = 5cos(10⁴t)): **V₁ = 2.34∠−47.3° V, V₂ = 1.17∠50° V**. Spring 2023 #2 (V_s = 5cos(10⁴t)): **i₁ = 0, i₂ = 0.05∠−90° A, i₃ = 0.035∠−135° A, V₂ = 1.77∠135° V**.
- Norton by nodal (Spring 2022 #2): find V_oc at a–b by nodal, then short a–b and find I_sc by nodal; Z_N = V_oc/I_sc. With a dependent source, never kill it.

### 11.10 Diodes: both assumptions with justification
**Spring 2026 #4:** 12 V → D1 → node A; 820 Ω A to ground; 150 Ω A to B; 1 kΩ B to ground; D2 anode at B, cathode at the 12 V rail. FBV 0.7 V.
- D1 on, D2 off: V_A = 11.3 V. i_R2 = 11.3/820 = 13.78 mA; i_R1 = i_R3 = 11.3/1150 = **9.82 mA**; **i_D1 = 23.6 mA**, **i_D2 = 0** ✓.
- Check D1: i_D1 = 23.6 mA > 0 ✓. Check D2: V_B = 9.82 V, v_AK = 9.82 − 12 = −2.17 V < 0.7 V → off ✓.

**Fall 2025 #3:** 10 V → D1 → 50 Ω → node N; 220 Ω N to ground; D2 from the 8 V source into N (anode at 8 V).
- (a) D1 on, D2 off: I₁ = (10 − 0.7)/270 = **34.4 mA**, V_N = 7.58 V, **V_D2 = 8 − 7.58 = 0.42 V** < 0.7 → off ✓. I₂ = 0, V_D1 = 0.7 V.
- (b) D1 off, D2 on: I₂ = (8 − 0.7)/220 = **33.2 mA**, V_N = 7.3 V, **V_D1 = 10 − 7.3 = 2.7 V** > 0.7 → D1 would conduct ✗.
- **(a) is correct**, because in (b) the "off" diode would have 2.7 V forward across it.

### 11.11 Diode tables and transfer characteristics (Spring 2024 #2, Fall 2023 #2, Spring 2023 #3, Spring 2022 #3)
Procedure for V_out vs V_in:
1. Find the **breakpoints**: the V_in at which each diode just turns on (its v_AK reaches FBV) or a Zener just breaks down (reaches BDV).
2. Between breakpoints every diode has a fixed state. Replace each with its model (FBV source or open) and solve the linear circuit: V_out = (slope)V_in + (intercept).
3. Check each region's assumed states at one V_in inside it.
4. For a table, plug each V_in into the matching region. Explain at the extreme values which diodes conduct and why.
- Spring 2024 #2 key (FBV 0.7): −5 < V_in < −0.7: slope 2/3, V_out = (2/3)(V_in + 0.7); −0.7 < V_in < 0.7: V_out = 0; 0.7 < V_in < 5: slope 1, V_out = V_in − 0.7.
- Spring 2023 #3 key (FBV 1.0 V, 2 V Zener): (V_in; V₁, V₂) = (5; 2.33, 1), (3; 1.66, 1), (1; 1, 1), (−4; −3, −2), (−5; −3.5, −2).
- A Zener in a table: positive side often clamps at its FBV (forward), negative side at −BDV (breakdown), or the reverse depending on orientation.

---


---

## 12. Diode circuit i–v sketches and load lines (worked)

### 12.1 Sketch the i–v curve of a diode network (Exam 3 example P1b)
Two terminals with test voltage v (top +) and current i into the top. Between them, two parallel branches: (left) two diodes in series pointing **up** (anode at the bottom terminal); (right) one diode pointing **down** (anode at the top terminal). No resistors. V_F = 0.7 V.

1. **v > 0:** the right diode is forward biased. It turns on at v = 0.7 V. No resistor, so above 0.7 V the current is set by the external circuit: a **vertical line at v = 0.7 V**.
2. **v < 0:** the left branch is forward biased, but needs both drops: it turns on at v = −1.4 V. **Vertical line at v = −1.4 V**, current negative.
3. **−1.4 V < v < 0.7 V:** all diodes off, **i = 0** (flat on the axis).

**Drawing:** horizontal segment on i = 0 from −1.4 to 0.7 V; vertical line upward at 0.7 V; vertical line downward at −1.4 V. Label both breakpoints.

**General rules:** each series diode adds 0.7 V to that branch's breakpoint. A series resistor turns the vertical line into a slope 1/R. A plain resistor across the terminals adds a line of slope 1/R through the origin in the "off" region.

### 12.2 Load line on a measured device curve (Exam 3 example P1c)
20 V source, 4 Ω series resistor, the "terpistor" (a device with a given i–v curve) across the output.
- KVL: 20 = 4i + v → i = (20 − v)/4.
- Intercepts: v = 0 → i = 5 A; i = 0 → v = 20 V. Draw the straight line between (0, 5) and (20, 0).
- It crosses the device curve at about **V_t ≈ 9 V, I_t ≈ 2.8 A** (read from the graph).
- Check: (20 − 9)/4 = 2.75 A, consistent with the curve reading.

If the source and resistor network is more complex, Thévenize it first; the line always runs from (V_th, 0) to (0, V_th/R_th).

---

## 13. Op amps (worked)

### 13.1 Two-stage derivation from the ideal rules (Exam 3 example P2)
**Stage 1:** V₁ through 10 kΩ into the − input, 30 kΩ feedback, + input grounded.
- v₊ = 0 → v₋ = 0 (virtual ground).
- KCL at v₋: V₁/10k + V_a/30k = 0 → **V_a = −3V₁**.

**Stage 2:** V_a through 10 kΩ into the − input, 20 kΩ feedback. The + input connects to V₂ through 1 kΩ, with 3 kΩ from + to ground.
- No current into +: v₊ = V₂ × 3/(1 + 3) = **0.75V₂**.
- v₋ = v₊ = 0.75V₂.
- KCL at v₋: (V_a − 0.75V₂)/10k = (0.75V₂ − V_out)/20k.
- Solve: V_out = 0.75V₂ − 2(V_a − 0.75V₂) = −2V_a + 2.25V₂.
- Substitute V_a = −3V₁: **V_out = 6V₁ + 2.25V₂** (matches the key).

**Check by superposition:** V₂ = 0 → stage 2 inverting gain −2 on −3V₁ gives 6V₁ ✓. V₁ = 0 → V_a = 0, stage 2 non-inverting gain (1 + 20/10) = 3 on 0.75V₂ gives 2.25V₂ ✓.

### 13.2 Op amp driving a BJT (Exam 3 example Q2)
+5 V on the op amp's + input. The op amp output drives the BJT base (node V_b). Feedback: 1 kΩ from V_b back to the − input, 2 kΩ from − to ground. BJT: collector through 100 Ω to +15 V, emitter through 680 Ω to ground. V_BE = 0.7 V, β = 49.
- Op amp is non-inverting with gain 1 + 1k/2k = 1.5: **V_b = 7.5 V**.
- **V_e = V_b − 0.7 = 6.8 V**.
- i_E = 6.8/680 = 10 mA; i_B = i_E/(β + 1) = 0.2 mA; i_C = βi_B = 9.8 mA.
- **V_o = 15 − (100)(9.8 mA) = 14.02 V**.
- **i_o** (op amp output current) = current down the feedback divider + base current = (7.5 − 5)/1k + 0.2 mA = 2.5 + 0.2 = **2.7 mA**. (The key omits i_o; this follows from KCL at V_b.)
- Check active region: v_CE = 14.02 − 6.8 = 7.22 V > 0.2 V ✓.

### 13.3 Batteries in the feedback path (HW19 #4, #5)
v₊ = 4 V, so v₋ = 4 V. A 1 V battery and a 3 kΩ resistor in series from v₋ to v_o. No current enters v₋, so no current flows in that series path: the 3 kΩ drops 0 V. v_o = 4 − 1 = **3 V** (battery + side at v₋).
Same idea, v₊ = 5 V and a 3 V battery directly from v₋ (+) to v_o: v_o = 5 − 3 = **2 V**.

### 13.4 Current source into a virtual ground (HW19 #2)
v₊ grounded, 1 A source into the − node, 4 Ω feedback. All 1 A flows through the 4 Ω from v₋ to the output: V_out = 0 − (1)(4) = **−4 V**.

### 13.5 Non-inverting amp with load current (HW19 #3)
40 kΩ feedback, 5 kΩ to ground, 20 kΩ load: gain = 1 + 40/5 = **9**. At v_s = 1 V, v_o = 9 V; i_o = 9/20k + 9/45k = 0.45 + 0.20 = **0.65 mA** (load plus feedback path).

### 13.6 Non-ideal op amp (HW19 #1)
A = 2×10⁵, R_in = 2 MΩ, R_out = 50 Ω, inverting amp with 10 kΩ input and 20 kΩ feedback, v_s = 2 V. Model: R_in from v₋ (node 1) to ground; output source A(v₊ − v₋) = −Av₁ behind 50 Ω.
- KCL node 1: (v_s − v₁)/10k + (v_o − v₁)/20k = v₁/2M.
- KCL output: (v₁ − v_o)/20k = (v_o + Av₁)/50.
- Solve: v₁ = 20.05 µV, v_o = −3.99994 V. **Gain −1.99997** (ideal −2). **i = 0.2 mA**.

### 13.7 Finite open-loop gain (HW19 #6)
Non-inverting, feedback fraction β = R₂/(R₁ + R₂). v_out = A(v_in − βv_out) → **G = A/(1 + Aβ)**. Ideal gain 6 (β = 1/6), A = 1000: G = 1000/(1 + 166.7) = **5.964** (0.6% low).

### 13.8 Integrator with a switched input (HW20 #1 pattern)
R = 100 kΩ, C = 0.1 µF (RC = 0.01 s), v_o(0) = −5 V. v_in = 10 V for 0 ≤ t ≤ 9 ms, then 8 V.
- v_o(t) = −5 − (10/0.01)t = **−5 − 1000t V**; at 9 ms, −14 V.
- After: v_o = −14 − 800(t − 0.009) = **−6.8 − 800t V**. Check at 20 ms: −22.8 V ✓.

---

## 14. BJTs (worked)

### 14.1 Emitter resistor, KVL on both loops (Exam 3 example P4)
2 V source, 10 kΩ to the base; R_E = 416 Ω emitter to ground; 2 kΩ collector resistor to +10 V; β = 100; V_B − V_E = 0.7 V.
- **Base loop:** 2 = 10k·i_B + 0.7 + 416·i_E, with i_E = 101 i_B.
- i_B = 1.3/(10,000 + 101 × 416) = 1.3/52,016 = **0.025 mA**.
- i_C = 100 i_B = **2.5 mA**; i_E = **2.525 mA**.
- **Collector loop:** V_out = 10 − (2k)(2.5 mA) = **5 V**.
- Check: V_E = 2.525 mA × 416 = 1.05 V; v_CE = 5 − 1.05 = 3.95 V > 0.2 V, active ✓.

### 14.2 Basic base-resistor bias (HW17 #1)
4 V through 20 kΩ to the base, emitter grounded, 6 V through 100 Ω to the collector, β = 50, v_BE = 0.7 V (assumed; state it).
- i_B = (4 − 0.7)/20k = **165 µA**; i_C = **8.25 mA**; v_o = 6 − 100 × 0.00825 = **5.18 V** (> 0.2 V, active ✓).

### 14.3 Design R_B from a measured collector current (HW17 #2)
β = 125, I_C = 0.01 A → I_B = 80 µA. Base loop from 12 V: R₁ = (12 − 0.7)/80 µA = **141 kΩ**.

### 14.4 β and input load lines from curves (HW17 #3)
- β from the output curves: read i_C at two i_B curves in the flat region, e.g. 1 mA at 10 µA → **β = 100**.
- Input load line, 10 kΩ base resistor: i_B = (V_in − v_BE)/10k; intercepts (0, V_in/10k) and (V_in, 0). Crossing with the i_B–v_BE curve gives (v_BE, i_B). For V_in = 0.5, 0.7, 1.0 V the crossings were about (0.48 V, ≈0), (0.58 V, 11 µA), (0.61 V, 38 µA).

---

## 15. MOSFETs (worked)

### 15.1 Operating point from characteristic curves (Exam 3 example Q1b)
V_in = 3 V drives the gate (v_GS = 3 V, source grounded); drain through 2 kΩ to 10 V; V_out at the drain.
- Drain load line: v_DS = 10 − 2k·i_D. Intercepts (0 V, 5 mA) and (10 V, 0 mA).
- It crosses the v_GS = 3 V curve at about **v_DS ≈ 2 V, i_D ≈ 4 mA**, so V_out ≈ 2 V. (The key writes "V_s ≈ 2 V"; it means v_DS = V_out.)
- Check: 10 − 2k × 4 mA = 2 V ✓, and the point sits on the flat part of the curve (saturation).

### 15.2 Gate tied to drain with a current source (HW18 #1)
K = 0.45 mA/V², V_to = 1.2 V, i_D = 65 µA. Gate tied to drain → always saturation.
- (v_GS − 1.2)² = 0.065/0.45 = 0.1444 → v_GS − 1.2 = 0.380 (keep the + root) → **v_DS = v_GS = 1.58 V**.
- Check: v_DS = 1.58 V ≥ 0.38 V ✓.

### 15.3 Design the source resistor (HW18 #2)
W/L = 25, KP = 80 µA/V², V_to = 1 V, gate divider 30 k/10 k from 12 V, drain at 12 V, target i_D = 0.5 mA.
- K = 25 × 80/2 = 1 mA/V² (if the course uses K = (W/L)KP, K = 2 mA/V²: state which).
- V_G = 3 V. v_GS = 1 + √0.5 = 1.707 V. V_S = 1.293 V. **R_S = 2.59 kΩ** (3 kΩ under the other K definition).
- Check: v_DS = 12 − 1.293 = 10.7 V ≥ 0.707 V, saturation ✓.

---

## 16. Transformers (worked)

### 16.1 Reflect a resistor and a source (Exam 3 example P5a)
Primary loop: 100∠0° V, 1 Ω, primary winding. Transformer 2:1 (a = 2). Secondary loop: 1 Ω and a 25∠0° V source.
- Reflect to the primary: 1 Ω × a² = **4 Ω**; 25 V × a = **50 V**, opposing the 100 V source (as drawn).
- One loop: 100 − 1·I₁ − 4·I₁ − 50 = 0 → **I₁ = 10∠0° A**.
- Check: secondary current I₂ = aI₁ = 20 A; secondary KVL: winding voltage = 100 − 10 = 90 V on the primary → 45 V on the secondary; 45 − 1(20) = 25 V = the source ✓.

### 16.2 Capacitance seen through a transformer (Exam 3 example P5b)
C_L = 1 µF on the secondary, 2:1. Impedance scales by a² = 4: Z′ = 4/(jωC_L) = 1/(jω C_L/4). So **C′_L = C_L/a² = 0.25 µF**. A capacitor reflects inversely to R and L.

### 16.3 Current divider through a transformer (Exam 3 example Q1a)
I_s = 10∠0° A into 20 Ω in parallel with a transformer primary; N₁:N₂ = 4; secondary load −j5 Ω.
- Reflect: −j5 × 16 = −j80 Ω.
- i_R = 10 × (−j80)/(20 − j80) = **9.70∠−14.04° A**.
- Primary voltage = 20 × i_R = 194∠−14.04° V → **V_c = 194/4 = 48.5∠−14.04° V**.

### 16.4 Line with source-side impedance (HW22 #1)
2400 V_RMS, line 2.8 + j6 Ω, 2400:480 (a = 5), Z_L = 10∠20° Ω.
- Z′_L = 25 × 10∠20° = 234.92 + j85.51 Ω. **Z_eq = 237.72 + j91.51 = 254.7∠21.05° Ω**.
- **I_p = 9.42∠−21.05° A_RMS**; I_s = 47.11∠−21.05° A; **V_L = 471.1∠−1.05° V_RMS**.

### 16.5 Line-loss efficiency (HW22 #2)
100 V_RMS, 1:9 step-up, R_line, 9:1 step-down, 20 Ω load.
- R_line = 0: transformers cancel, **P = 100²/20 = 500 W**.
- 98% efficiency, any reflection: 1620/(1620 + R_line) = 0.98, or 20/(20 + R_line/81) = 0.98 → **R_line ≤ 33.1 Ω** (all three methods agree).

---

## 17. Filters and Bode plots (worked)

### 17.1 60 Hz notch filter (Exam 3 example Q3)
V_in → 53.1 Ω series → V_out node; from V_out to ground, 10 µF in series with 704 mH.
- Divider with Z_LC = j(ωL − 1/(ωC)) = jX: **H(f) = jX/(53.1 + jX)**, |H| = |X|/√(53.1² + X²).
- f₀ = 1/(2π√(0.704 × 10⁻⁵)) = **59.98 Hz**: X = 0, |H| → 0 (the notch).

| f (Hz) | \|H\| | \|H\| (dB) |
|---|---|---|
| 6 | 0.9998 | 0.00 |
| 50 | 0.8775 | −1.14 |
| 59 | 0.1631 | −15.75 |
| 59.5 | 0.0807 | −21.87 |
| 60 | 0.0027 | −51.36 |
| 60.5 | 0.0853 | −21.38 |
| 61 | 0.1656 | −15.62 |
| 70 | 0.8402 | −1.51 |
| 600 | 0.9998 | 0.00 |

The posted key lists 0.8066 at 59.5 Hz; the correct value is **0.0807** (its dB entry, −21.87, matches 0.0807).
**Drawing:** 0 dB line across, a narrow deep spike down to about −51 dB at log₁₀(60) = 1.78, symmetric shoulders near −15 to −22 dB at ±0.5 to 1 Hz.

### 17.2 RL low-pass (HW21 #2)
Series L, output across R: **H = 1/(1 + jf/f_c)**, f_c = R/(2πL). |H|_dB = −10 log[1 + (f/f_c)²]. Asymptotes 0 dB and −20 dB/decade; ∠H = −tan⁻¹(f/f_c), −45° at f_c.

### 17.3 High-pass filter with gain 2 (Lab 10)
C = 0.1 µF, R₁ = 10 kΩ on v₊, non-inverting gain 2: **H = 2(jf/f_B)/(1 + jf/f_B)**, **f_B = 159.2 Hz**. Computed |H|: 0.125 (10 Hz), 0.599 (50 Hz), 1.414 (159 Hz), 1.975 (1 kHz), 2.000 (10 kHz). Passband +6 dB. Measured values matched within about 4%.

### 17.4 Identifying a filter quickly
Replace C by an open and L by a short (DC), then C by a short and L by an open (high f). Whatever reaches the output at each extreme tells you low-pass, high-pass, band-pass or notch.

---

## 18. Second order and phasor nodal on Exam 3 (worked)

### 18.1 Series RLC step (Exam 3 example P6)
V_S = 16 V, R = 64 Ω, L = 0.8 H, C = 2 mF; v_C(0) = 0, i(0) = 0; switch closes at t = 0.
- α = R/2L = 40 s⁻¹; ω₀ = 1/√(LC) = 25 rad/s. α > ω₀ → **overdamped**.
- s = −40 ± √(1600 − 625) = **−8.78, −71.22 s⁻¹**.
- v_C = 16 + A₁e^(−8.78t) + A₂e^(−71.22t). A₁ + A₂ = −16; −8.78A₁ − 71.22A₂ = 0 (since i(0) = 0) → **A₁ = −18.25, A₂ = 2.25**.
- **v_C(t) = 16 − 18.25e^(−8.78t) + 2.25e^(−71.22t) V**; **i(t) = C dv_C/dt = 0.320e^(−8.78t) − 0.320e^(−71.22t) A**.
- Check: v_C(0) = 0 ✓, i(0) = 0 ✓, v_C(∞) = 16 ✓.

### 18.2 Phasor nodal with a dependent source (Exam 3 example P3)
20cos(4t) V, 10 Ω to V₁; 0.1 F from V₁ to ground (current i_x down); 1 H from V₁ to V₂; dependent current source 2i_x into V₂ (upward); 0.5 H from V₂ to ground. ω = 4.
- Z_C = −j2.5 Ω, Z_1H = j4 Ω, Z_0.5H = j2 Ω. i_x = V₁/(−j2.5).
- Node V₁: (V₁ − 20)/10 + V₁/(−j2.5) + (V₁ − V₂)/(j4) = 0.
- Node V₂: (V₂ − V₁)/(j4) + V₂/(j2) − 2i_x = 0.
- **V₁ = 18.97∠18.43° V, V₂ = 13.91∠−161.57° V, i_x = 7.59∠108.43° A** → i_x(t) = 7.59cos(4t + 108.43°) A.

---

## 19. Exam 3 example problems: answer summary

| Problem | Answer | Section |
|---|---|---|
| P1a capacitor energy, 0.1 µF at 20 V | **20 µJ** (key says "microwatt": wrong unit) | 0 (rule 11) |
| P1b diode network i–v | i = 0 for −1.4 < v < 0.7 V; vertical at 0.7 and −1.4 V | 12.1 |
| P1c terpistor load line | V_t ≈ 9 V, I_t ≈ 2.8 A | 12.2 |
| P2 two op amps | V_out = 6V₁ + 2.25V₂ | 13.1 |
| P3 phasor nodal, dependent source | i_x = 7.59∠108.43° A | 18.2 |
| P4 BJT with R_E | V_out = 5 V (i_B 0.025, i_C 2.5, i_E 2.525 mA) | 14.1 |
| P5a transformer reflection | I₁ = 10∠0° A | 16.1 |
| P5b capacitance through 2:1 | 0.25 µF | 16.2 |
| P6 series RLC step | overdamped; v_C = 16 − 18.25e^(−8.78t) + 2.25e^(−71.22t) | 18.1 |
| Q1a transformer current divider | i_R = 9.70∠−14.04° A, V_c = 48.5∠−14.04° V | 16.3 |
| Q1b FET operating point | v_DS ≈ 2 V, i_D ≈ 4 mA | 15.1 |
| Q2 op amp + BJT | V_b = 7.5, V_e = 6.8, V_o = 14.02 V, i_o = 2.7 mA | 13.2 |
| Q3 notch filter | f₀ = 59.98 Hz, table in 17.1 | 17.1 |

All of these were recomputed numerically and agree with the key except where noted.

---

## 20. Labs 7 to 10

- **Lab 7 (diodes):** i_D = (CH1 − CH2)/R vs v_D = CH2; 1N4001 drop 0.55 to 0.62 V at mA. Half-wave peak ≈ V_p − 0.6 V. Ripple with 1 kΩ at 60 Hz: about 0.9 V (10 µF) and 0.27 V (47 µF).
- **Lab 8 (BJT):** 2N3904 pinout E–B–C (flat face toward you; check markings). All three legs in different breadboard columns, or the base shorts to the emitter/collector and V_be reads 0 V. i_b = (V_s − V_be)/100k; i_c = (CH1 − CH2)/R_C; β = i_c/i_b in the flat region.
- **Lab 9 (op amps):** 741 pins 2 (−IN), 3 (+IN), 6 (OUT), 7 (+V), 4 (−V); straddle the centre gap; ±5 V supply. No feedback path → output slams rail to rail as a square wave. Inverting gain −1.5 measured within 2%; non-inverting 5.8 vs 5.7. Summing amp with 1 kHz and 1.01 kHz → 10 Hz beat, clipped bursts.
- **Lab 10 (filters):** high-pass f_B = 159 Hz with gain 2; measured |H| within about 4% of theory. A series input C needs R₁ to ground on +IN, or +IN floats and the output drifts to the rail. Envelope detector f_c = 79.6 Hz; beat output at f₂ − f₁ (5, 10, 15 Hz). A speaker (CST-951, about 30 Ω coil) loads the output and reduces the amplitude. At 100 ms/div the scope samples too slowly to show a 4 kHz carrier (aliasing).

---

## 21. Conceptual short-answer bank

**Exam 3 additions**
- **Why is an op-amp input a "virtual ground"?** Very high open-loop gain forces v₋ = v₊; with v₊ = 0 the − node sits at 0 V without being connected to ground.
- **Why use a voltage follower?** Gain 1, but very high input and very low output resistance: it isolates a sensitive source from a load (removes loading error).
- **Comparator:** open-loop op amp; output saturates at the rail matching the sign of v₊ − v₋.
- **Why can't a 741 on ±5 V output 7.5 V?** Output swing is limited to about 1 to 1.5 V inside each rail; larger ideal outputs clip.
- **What does R_E do in a BJT stage?** Provides negative feedback; looks like (β+1)R_E from the base; makes the operating point less sensitive to β.
- **BJT vs FET input:** BJT base draws current (i_B); FET gate draws none.
- **Transformer and DC:** an ideal transformer passes only AC; DC on the primary gives nothing on the secondary.
- **Why transmit power at high voltage?** Same power at lower current; loss I²R_line falls by a².
- **−3 dB means** the output power is half and the voltage is 1/√2 of the passband value.
- **Notch at 60 Hz:** removes mains hum; series LC is a short at f₀, so the output node is pulled to ground only at f₀.
- **20 dB/decade** per first-order (one C or one L) section; 40 dB/decade for second order.

**Exam 2 bank (still in scope)**

- **Which phasor leads?** The one with the larger angle in the same +cos form. In an inductor, voltage leads current by 90°; in a capacitor, current leads voltage by 90°.
- **Impedance of L at DC / high frequency:** 0 / ∞. Capacitor: ∞ / 0.
- **Average power in a pure inductor or capacitor:** zero. Only resistance absorbs average power.
- **Power factor lagging** means inductive load, current lags voltage, θ > 0.
- **Why can't you add phasors at different frequencies?** The ω was dropped assuming it is common; with two ω values the rotating vectors do not keep a fixed angle.
- **Effect of increasing R in series RLC:** α increases; moves from underdamped toward overdamped; ringing decays faster.
- **Effect of increasing C in series RLC:** ω₀ decreases, R_crit decreases.
- **Undamped condition:** R = 0 in series RLC; oscillates forever at ω₀.
- **Diode forward drop with temperature or current:** current grows exponentially with v_D; each 60 mV is about 10× current (n = 1).
- **Bigger filter capacitor:** less ripple, larger charging current spikes.
- **RMS of 120 V household voltage:** 120 V is the RMS value; peak is 170 V.
- **Inductor current graph with a jump:** impossible. Capacitor voltage with a jump: impossible.
- **The complementary solution dies out** because its exponentials decay with α > 0 (or 1/τ > 0); the forced sinusoid remains.

---

---

## 22. Verification protocol

Run at least one check per answer and show it.

1. **Second order:** x(0) and x′(0) reproduce the initial conditions; x(∞) matches the DC answer; s₁ + s₂ = −2α and s₁s₂ = ω₀².
2. **Phasor KVL/KCL:** element phasor voltages around a loop sum to zero in rectangular form; currents at a node sum to zero.
3. **Power conservation:** Σ P delivered = Σ P absorbed; Σ Q also balances.
4. **Impedance sanity:** |Z| of a parallel combination is not larger than the largest branch for like elements; Z_in angle between −90° and +90° for a passive network.
5. **Phase sanity:** inductor current lags its voltage by exactly 90°, capacitor current leads by 90°.
6. **Diodes:** every assumed state is checked (current sign for on and breakdown, voltage range for off). Exactly one state survives.
7. **Load line:** the Q point satisfies both the line and the Shockley equation to 3 significant figures.
8. **First order:** at t = 0 and t → ∞ the formula reproduces the stated initial and final values.
9. **Units:** ω in rad/s inside every jωL and 1/(jωC); farads and henries in base units.
10. **Op amps:** substitute the answer back: v₋ = v₊ and KCL at the − node both hold; |v_out| is inside the supply rails.
11. **BJT:** v_CE > 0.2 V (active), i_E = i_B + i_C, and both loop KVLs close.
12. **FET:** the chosen root has v_GS > V_to; the region condition (v_DS ≥ v_GS − V_to for saturation) holds.
13. **Transformer:** power in = power out (V₁I₁* = V₂I₂*); convert back to the original side and re-check that side's KVL.
14. **Filter:** |H| at DC and at high f matches the C-open/L-short reasoning; |H| = 1/√2 of the passband at f_B; for a notch, |H| ≈ 0 at f₀.

---

## 23. Error checklist

| Symptom | Likely cause |
|---|---|
| Phasor angle off by 180° | atan of a negative real part without adding 180° |
| Phasor angle off by 90° | sin not converted to cos first, or converted the wrong way |
| v(t) at a time is wrong | ωt left in radians while φ was in degrees |
| Impedance magnitude 6.28× off | used f instead of ω |
| Capacitor impedance has the wrong sign | 1/j = −j, so Z_C = −j/(ωC) |
| Power off by 2× | mixed peak phasors with the RMS formula |
| Superposition with two ω gives a single phasor | phasors of different frequencies were added |
| 2nd-order constants wrong | used x(0) instead of x(0) − x(∞), or wrong x′(0) |
| Damping case wrong | used the t < 0 circuit, or series formula on a parallel RLC |
| Diode answer has a negative forward current | wrong state; try the next combination |
| Zener treated as a forward diode in reverse | reverse current at BDV only flows cathode to anode |
| V_T wrong | temperature not converted to kelvin |
| Lab ringing frequency lower than predicted | generator 50 Ω and coil resistance ignored |
| Lab voltages far from calculated | a resistor 10× off (47 Ω vs 470 Ω: third band black vs brown) |
| Z element type answered with only one option | positive angle fits R–L series AND R–L parallel |
| τ includes a resistor that leads to an open switch | that resistor carries no current after switching; drop it |
| Load line slope compared backwards | steeper line = larger current intercept = smaller R |
| Diode table region wrong | breakpoints not found first; check one point per region |
| Dependent source killed in phasor Thévenin/Norton | never kill dependent sources; use V_oc/I_sc or a test source |
| Op-amp gain sign wrong | inverting vs non-inverting mixed up; signals on both pins need superposition |
| Op-amp answer above the supply | ideal answer is fine on paper, but the real output clips; mention it |
| Resistor in a feedback path with a battery assumed to drop voltage | no current flows into v₋, so it drops 0 V |
| BJT i_B too large | forgot (β+1)R_E in the base loop |
| BJT v_CE < 0.2 V | transistor saturated: use v_CE = 0.2 V, i_C < βi_B |
| FET quadratic gives two roots | keep v_GS > V_to; the other is cutoff |
| FET current off by 2× | K defined with or without the ½; state the course definition |
| Reflected capacitance wrong | C reflects as C/a² (secondary to primary), the inverse of R and L |
| Transformer current direction | I₂ = aI₁ (current steps up when voltage steps down) |
| Efficiency computed with resistances on different sides | reflect both to the same side first |
| dB off by 2× | used 10 log for a voltage ratio; use 20 log |
| Filter type misidentified | check DC (C open, L short) and high f (C short, L open) |
| Notch \|H\| value wildly off near f₀ | rounding X = ωL − 1/ωC too early; keep 5 significant figures near resonance |
| Capacitor energy stated in watts | energy is joules (½CV²) |

