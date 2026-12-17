# ENME331 Exam 3 Solver Guide for AI Models

Dec 17, 2026 · @sam

## Instructions to the AI

You are solving ENME331 (UMD Introduction to Fluid Mechanics) Exam 3 / Final Exam problems. The exam is cumulative but weighted toward the last third of the course: dimensional analysis, Navier Stokes and Couette flow, control volume momentum, external flow and boundary layers, and pipe flow. A hydrostatics problem is still likely.

Rules for every solution:

1. Use only the formulas on the course formula sheet (next section). If a result needs something not on the sheet (for example Colebrook or a C\_D chart), say so and use the sheet version instead (Haaland for friction factor), unless the problem gives a chart or value.
2. Start every problem by listing knowns, unknowns and assumptions (steady, incompressible, fully developed, laminar or turbulent, etc).
3. Name the governing equation from the sheet before using it, then cancel terms one at a time with a reason for each cancellation.
4. Keep units on every number. Convert mm to m and kPa to Pa before substituting.
5. Check the flow regime (Re) before picking a laminar or turbulent formula, and state the Re value.
6. Box or clearly label the final answer with units and 3 significant figures.
7. Finish with a one line sanity check (sign, magnitude, regime).
8. For iterative problems (pipe flow types 2 and 3), show the guess, each iteration, and the converged value. If the equation can have two roots (pump or turbine problems), report both and say which is physical or that both satisfy the equations.

Output format: short problem solving steps, plain text, symbols written with underscores (V\_1, h\_L, C\_D, Re\_x), no heavy formatting.

## Formula sheet (the only formulas allowed)

These are exactly the equations on the exam’s attached sheet. Fluid properties and charts are given in each problem when needed.

Fluid statics

- dp/dz = -rho g; p\_1 - p\_2 = rho g (z\_2 - z\_1); p\_1 = p\_2 + gamma h; gamma = rho g
- Flat surface: F\_R = gamma h\_C A; y\_R = I\_xc/(y\_C A) + y\_C
- Rectangle (width b, height a): A = b a, I\_xc = (1/12) b a^3
- Circle: A = pi R^2, I\_xc = pi R^4/4; semicircle: A = pi R^2/2, I\_xc = 0.1098 R^4, centroid 4R/(3 pi) from flat edge
- Triangle: A = a b/2, I\_xc = b a^3/36, centroid a/3 from base; quarter circle: A = pi R^2/4, I\_xc = 0.05488 R^4
- Buoyancy: F\_B = gamma\_f V\_s

Kinematics and Bernoulli

- a = dV/dt + u dV/dx + v dV/dy + w dV/dz
- Streamline dy/dx = v/u; pathline dx/dt = u, dy/dt = v
- Bernoulli (steady, incompressible, inviscid, along streamline): 1/2 rho V^2 + p + rho g z = constant
- Normal to streamline: rho V^2/R = -dp/dn - rho g dz/dn
- Q = A V, m\_dot = rho A V; static p, dynamic 1/2 rho V^2, stagnation p + 1/2 rho V^2

Control volume

- Mass: d/dt integral\_cv rho dV + integral\_cs rho (V . n) dA = 0
- Momentum: d/dt integral\_cv rho V dV + integral\_cs rho V (V . n) dA = - integral\_cs p n dA + integral\_cv rho g dV + F\_visc
- Energy: \[p/rho + V^2/2 + g z\]\_in + w\_net\_in = \[p/rho + V^2/2 + g z\]\_out + loss
- Head form: \[p/gamma + alpha V^2/(2g) + z\]\_in + h\_s = \[p/gamma + alpha V^2/(2g) + z\]\_out + h\_L
- Moving CV (steady, incompressible): integral\_cs W rho (W . n) dA = sum F, W = V - V\_c

Differential analysis

- Continuity: du/dx + dv/dy + dw/dz = -(1/rho) D rho/Dt (= 0 incompressible)
- Navier Stokes (incompressible, 2D, steady):
  - x: rho (u du/dx + v du/dy) = -dp/dx + rho g\_x + mu (d2u/dx2 + d2u/dy2)
  - y: rho (u dv/dx + v dv/dy) = -dp/dy + rho g\_y + mu (d2v/dx2 + d2v/dy2)
- Shear stress: tau\_yx = tau\_xy = mu (du/dy + dv/dx)
- Parallel plates, u = u(y), v = 0: -dp/dx + rho g\_x + mu d2u/dy2 = 0, dp/dx = constant, dp/dy = rho g\_y

Dimensional analysis

- Buckingham Pi: p = n - d (p = number of Pi groups, n = number of variables, d = number of dimensions)

External flow

- D = integral p cos(theta) dA + integral tau\_w sin(theta) dA; C\_D = D/(1/2 rho U^2 A)
- L = -integral p sin(theta) dA + integral tau\_w cos(theta) dA; C\_L = L/(1/2 rho U^2 A)
- Laminar flat plate: delta/x = 5/sqrt(Re\_x); tau\_w = 0.332 U^(3/2) sqrt(rho mu/x); C\_D = 1.328/sqrt(Re\_l)
- Turbulent flat plate: delta/x = 0.370/Re\_x^(1/5); Re\_x,critical = 5 x 10^5
- C\_Df = 0.455/(log Re\_l)^2.58 - 1700/Re\_l (transitional); C\_Df = 0.455/(log Re\_l)^2.58 (turbulent, smooth)
- C\_Df = \[1.89 - 1.62 log(epsilon/l)\]^(-2.5) (fully turbulent, rough)

Pipe flow

- Major: h\_L = f (l/D) V^2/(2g); delta\_p/(1/2 rho V^2) = f l/D
- Minor: h\_L = K\_L V^2/(2g)
- f = 64/Re\_D (laminar); 1/sqrt(f) = -1.8 log\[ ((epsilon/D)/3.7)^1.11 + 6.9/Re \] (turbulent, Haaland)
- Entrance length: l\_e/D = 0.06 Re (laminar); l\_e/D = 4.4 Re^(1/6) (turbulent)

## Identify the problem type first

Match the problem to one of these types, then follow that section’s procedure.

| Clue in the problem | Type | Main equation | Section |
| --- | --- | --- | --- |
| Gate, hatch, dam, hinge, moment to open, submerged plate | Hydrostatic force | F\_R = gamma h\_C A, y\_R, or integrate p dA | Hydrostatics and dimensional analysis |
| “Using repeating variables”, “nondimensional form”, Pi groups, model/prototype | Dimensional analysis | p = n - d | Hydrostatics and dimensional analysis |
| Belt, plates, film, “start with Navier Stokes”, velocity profile, shear stress zero | Couette / Poiseuille | N-S x equation, u = u(y) | Navier Stokes |
| Velocity profile measured upstream and downstream, wake, streamlines as CV edges, drag per unit width | CV mass + momentum | integral rho u (V . n) dA = F | Control volume |
| Flat plate, boat hull, sign, boundary layer thickness, skin friction | Flat plate boundary layer | C\_Df, delta/x | External flow |
| Sphere, cylinder, C\_D chart, terminal velocity, power to overcome drag | Form drag | D = C\_D 1/2 rho U^2 A | External flow |
| Reservoirs, pipe length, elbows, K\_L, pump, turbine, find Q or D | Pipe flow | Energy eq + h\_L = (f l/D + sum K\_L) V^2/(2g) | Pipe flow |

General workflow for every type:

1. Sketch, label points or CV, pick coordinate directions.
2. List knowns with SI units, unknowns, assumptions.
3. Write the governing equation from the sheet in full.
4. Cancel terms with a stated reason.
5. Solve symbolically first, then substitute numbers.
6. Check regime (Re) and sign; iterate if f or C\_D depends on the unknown.
7. Report the answer with units.

## Hydrostatics and dimensional analysis

Hydrostatic force on a plane surface: use F\_R = gamma h\_C A with the center of pressure y\_R, or integrate the pressure directly when a moment about a hinge is asked.

Procedure for force and moment on a gate or hatch:

1. Set s = distance along the gate measured from the hinge. Depth at s is H + s sin(angle); for a vertical gate depth = H + s.
2. Pressure p = gamma (depth). Use gage pressure when air acts on the other side.
3. Force F = integral p b ds over the gate (b = width).
4. Moment about hinge M = integral p b s ds. For a vertical square gate of side h with the hinge at depth H at the top edge: M = gamma h \[H h^2/2 + h^3/3\].
5. Shortcut check: F\_R = gamma h\_C A and moment arm (y\_R - y\_hinge), where y\_R = I\_xc/(y\_C A) + y\_C.
6. Watch where H is measured to (hinge, top, centroid or free surface). In past homework the answer changed when depth was measured to the top instead of the centroid.

Buckingham Pi procedure:

1. List every variable including the dependent one; n = count.
2. Write MLT dimensions for each (force = M L T^-2, moment = M L^2 T^-2, pressure = M L^-1 T^-2, mu = M L^-1 T^-1, rho = M L^-3, gamma = M L^-2 T^-2).
3. d = number of independent dimensions (usually 3). p = n - d Pi groups.
4. Pick the repeating variables given (or ones that together contain M, L, T and are not the dependent variable).
5. Form each Pi = (non repeating variable) x rho^a g^b h^c and solve for the exponents so every dimension cancels.
6. Write Pi\_1 = phi(Pi\_2, ...). Check each Pi is dimensionless.
7. For a model/prototype question, set the independent Pi groups equal (Froude: V/sqrt(g L); Reynolds: rho V L/mu; cavitation: (p\_r - p\_v)/(1/2 rho V^2)) and solve for the unknown scale.

Common dimensional results:

- Moment on a gate with {rho, g, h} repeating: M/(rho g h^4) = phi(H/h)
- Drag with {rho, V, D}: D/(rho V^2 D^2) = phi(Re, epsilon/D)
- Pressure drop in a pipe: delta\_p/(rho V^2) = phi(Re, l/D, epsilon/D)

## Navier Stokes and Couette flow

For flow between plates, belts, films or bearings, reduce the x momentum equation to mu d2u/dy2 = dp/dx - rho g\_x, integrate twice, and apply no slip.

Procedure:

1. Align x with the flow (along a slope if tilted), y across the gap. State g\_x = g sin(theta) if x points downslope, -g sin(theta) if upslope; g\_y = -g cos(theta).
2. Assumptions: steady (d/dt = 0), incompressible, 2D, fully developed (du/dx = 0), parallel flow (v = 0).
3. Continuity: du/dx + dv/dy = 0 gives du/dx = 0, so u = u(y).
4. Cancel in x N-S: left side rho(u du/dx + v du/dy) = 0 (du/dx = 0, v = 0); d2u/dx2 = 0. Left with 0 = -dp/dx + rho g\_x + mu d2u/dy2.
5. Integrate: u(y) = (1/(2 mu))(dp/dx - rho g\_x) y^2 + C\_1 y + C\_2.
6. Boundary conditions (no slip): u = 0 at a fixed wall, u = U at a moving wall (sign of U by its direction relative to x). Free surface: du/dy = 0 (zero shear).
7. Solve for C\_1, C\_2 and write the profile.
8. Shear stress: tau = mu du/dy. Flow rate per unit width: q = integral u dy over the gap.
9. For “shear zero at a wall” set du/dy = 0 at that wall and solve for U. For “zero net flow” set q = 0.

Key results to check against:

- Plane Couette (no pressure gradient, no gravity): u = U y/h, tau = mu U/h.
- Plane Poiseuille (both plates fixed): u = (1/(2 mu))(dp/dx)(y^2 - h y), q = -(h^3/(12 mu)) dp/dx.
- Film down an incline (free surface at y = h): u = (rho g sin(theta)/mu)(h y - y^2/2).
- Two fluids stacked: same u and same tau at the interface; solve each layer separately.
- Bearings and rotating cylinders with small gap: treat as Couette with U = omega R; torque = tau (2 pi R L) R.

## Control volume momentum and wake drag

When upstream and downstream velocity profiles are given, find the unknown inlet height from mass conservation, then get drag from the momentum deficit.

Procedure (2D, per unit width, steady, incompressible):

1. Draw the CV: inlet face, outlet face, and side edges. If the sides follow streamlines, no mass crosses them. If the sides are straight walls of a tunnel or a fixed box, mass may cross the sides (side flow m\_side = inflow - outflow) and that flow carries x momentum U\_in out.
2. Mass: integral u\_in dy (inlet) = integral u\_out dy (outlet). For uniform inlet: U\_in (2 H\_in) = integral from -H\_out to H\_out of u\_out dy. Solve for H\_in.
3. x momentum: sum F\_x = integral\_out rho u^2 dy - integral\_in rho u^2 dy (+ side outflow x momentum if any).
4. Forces: uniform pressure all around gives zero net pressure force. The only x force on the fluid is -D (the object pushes the fluid backward).
5. So D = rho \[ integral\_in u^2 dy - integral\_out u^2 dy \] (per unit width).
6. Use symmetry: integrate 0 to H and double, or integrate -H to H directly.
7. Useful integrals: integral from -1 to 1 of cos(pi y) dy = 0; integral from -1 to 1 of cos^2(pi y) dy = 1; integral from -a to a of (y/a)^2 dy = 2a/3.
8. C\_D = D/(1/2 rho U^2 (frontal height)).

Other CV momentum problems (jets, vanes, nozzles):

- Write sum F = sum m\_dot V\_out - sum m\_dot V\_in for each direction with signs.
- Include pressure forces p A at inlets and outlets in gage pressure.
- Moving vane: use relative velocity W = V - V\_c in the momentum flux, m\_dot = rho A W.
- Anchoring force on the CV = minus the force the fluid needs.

## External flow, boundary layers and drag

Compute Re first; it decides every formula choice in this section.

Flat plate friction drag (boat hull bottom, sign face, wing skin):

1. Re\_l = rho U l/mu, with l = length in the flow direction (not the width).
2. Pick C\_Df: Re\_l < 5 x 10^5 laminar, C\_Df = 1.328/sqrt(Re\_l). 5 x 10^5 < Re\_l < about 10^7 transitional, C\_Df = 0.455/(log Re\_l)^2.58 - 1700/Re\_l. Fully turbulent smooth: 0.455/(log Re\_l)^2.58. Rough: \[1.89 - 1.62 log(epsilon/l)\]^(-2.5).
3. D\_f = C\_Df (1/2 rho U^2) A, A = wetted area = l x b, per side. Multiply by 2 if both sides are wetted.
4. Boundary layer thickness at x: laminar delta = 5 x/sqrt(Re\_x); turbulent delta = 0.370 x/Re\_x^(1/5).
5. Local wall shear (laminar): tau\_w = 0.332 U^(3/2) sqrt(rho mu/x). Drag of a plate section = integral tau\_w b dx. For a triangular or tapered plate, let width b(x) vary and integrate tau\_w b(x) dx.
6. Drag on the front part vs back part: D(0 to x) scales with sqrt(x) in laminar flow, so the front half carries about 71 percent of the drag.

Form drag (spheres, cylinders, signs, poles):

1. Re = rho U D/mu with D the diameter.
2. Read C\_D from the given chart (Munson Fig 9.21 sphere/cylinder, 9.23 shapes). Plate normal to flow C\_D about 1.1 to 2.0 by aspect ratio; cylinder about 1.0 to 1.2 in 10^3 < Re < 2 x 10^5; sphere about 0.5 in the same range; drag crisis near Re = 3 x 10^5 drops sphere C\_D to about 0.2.
3. A = frontal (projected) area: D x L for a cylinder, pi D^2/4 for a sphere.
4. D = C\_D (1/2 rho U^2) A. Power to overcome drag P = D U.
5. Terminal velocity or tether problems: sum forces = 0 (weight, buoyancy, drag, tension). Guess C\_D, solve U, compute Re, re-read C\_D, repeat.
6. Pressure distribution given: C\_D = (1/(q D)) integral p cos(theta) R d(theta), integrate segment by segment.

Lift: L = C\_L (1/2 rho U^2) A, with A = planform area for wings.

## Pipe flow

Every pipe problem is the head form energy equation between two points plus h\_L = (f l/D + sum K\_L) V^2/(2g), with f from Haaland.

Setup:

1. Pick point 1 and point 2 at reservoir free surfaces when possible (p = 0 gage, V = 0). If the pipe discharges to air, point 2 is the jet exit (p = 0, V = pipe V, and then do not add an exit loss).
2. Energy: p\_1/gamma + V\_1^2/(2g) + z\_1 + h\_p = p\_2/gamma + V\_2^2/(2g) + z\_2 + h\_L + h\_T.
3. Pump: h\_p = W\_dot/(gamma Q). Turbine: h\_T = W\_dot/(gamma Q). Efficiency: W\_shaft = W\_fluid/eta for pumps, W\_shaft = eta W\_fluid for turbines.
4. Sum K\_L: count every fitting in the figure (entrance 0.5 sharp, 0.8 or 0.78 reentrant, 0.04 rounded; exit 1.0 into a tank; elbows, valves, filters as given).
5. Re = rho V D/mu = V D/nu. Laminar if Re < 2300: f = 64/Re. Turbulent: Haaland with epsilon/D.

Three solution types:

| Type | Known | Unknown | Method |
| --- | --- | --- | --- |
| 1 | Q, D, l | h\_L, delta\_p or pump power | Direct: V, Re, f, h\_L, then energy eq |
| 2 | h\_L (or delta\_p, power), D, l | Q | Guess f (fully rough value), solve V from energy eq, Re, new f, repeat |
| 3 | Q, h\_L, l | D | Write f = c D^5 (from energy eq) and Re = 4Q/(pi D nu); guess f, get D, Re, epsilon/D, new f, repeat. Or guess D directly and check h\_L |

Special cases:

- Pump or turbine with power given and Q unknown: h\_p = W/(gamma A V) puts V in a denominator, giving a cubic in V. There can be two positive roots for a turbine; report both.
- Recirculating loop (same tank, same point): h\_p = h\_L.
- Cavitation at a pump inlet: set p\_inlet = p\_v (absolute) and use absolute pressures; p\_atm = 101 kPa unless given. Solve for max length or max height.
- Branching / three reservoirs: same head drop along parallel branches to tanks at the same elevation; continuity at the junction Q\_1 = Q\_2 + Q\_3.
- Pipes in series: same Q, add h\_L. Parallel: same h\_L, add Q.
- Iterate until f changes by less than about 1 percent; usually 2 to 3 iterations.

## Worked practice exam (Spring 2026 final)

Answers: M = 52.3 kN m; D\_f = 7.7 mN, delta = 5.4 mm; U\_belt = 2.45 mm/s up the slope; H\_in = 0.667 m, D = 3.6 N/m; Q = 0.143 or 0.348 m^3/s.

Problem 1: hatch moment (vertical square hatch, side h, hinge at top edge at depth H)

- (a) Variables M, rho, g, h, H: n = 5, d = 3, so p = 2. Dimensions: M = M L^2 T^-2, rho = M L^-3, g = L T^-2, h = L, H = L.
- Pi\_1 = M rho^a g^b h^c: M: 1 + a = 0, a = -1; T: -2 - 2b = 0, b = -1; L: 2 - 3a + b + c = 0, c = -4. Pi\_1 = M/(rho g h^4).
- Pi\_2 = H/h. Result: M/(rho g h^4) = phi(H/h).
- (b) s from the hinge down, depth = H + s, p = rho g (H + s).
- M = integral from 0 to h of rho g (H + s) s h ds = rho g h \[H h^2/2 + h^3/3\].
- M = 1000(9.8)(1)\[10(1)/2 + 1/3\] = 9800(5.333) = 52,300 N m. Check form: M/(rho g h^4) = H/(2h) + 1/3.

Problem 2: model ship hull, L = 0.35 m, W = 0.12 m, V = 0.3 m/s

- Re\_L = rho V L/mu = 1000(0.3)(0.35)/0.001 = 1.05 x 10^5, laminar (below 5 x 10^5).
- C\_D = 1.328/sqrt(1.05 x 10^5) = 0.00410.
- D\_f = C\_D (1/2 rho V^2)(L W) = 0.00410(45)(0.042) = 7.75 x 10^-3 N.
- delta(L) = 5 L/sqrt(Re\_L) = 5(0.35)/324 = 5.40 x 10^-3 m = 5.4 mm.

Problem 3: belt over a tilted plane, h = 1 mm, theta = 30 deg, rho = 850, mu = 0.85, dp/dx = 0

- (a) x down the slope, y normal to the plane (y = 0 plane, y = h belt). Steady, fully developed, v = 0, u = u(y). x N-S reduces to 0 = rho g sin(theta) + mu d2u/dy2.
- (b) u(0) = 0 (plane fixed), u(h) = U\_belt (positive down the slope).
- (c) u(y) = -(rho g sin(theta)/(2 mu)) y^2 + \[U\_belt/h + rho g sin(theta) h/(2 mu)\] y.
- (d) tau at y = 0: mu du/dy = mu C\_1 = 0, so U\_belt = -rho g sin(theta) h^2/(2 mu) = -850(9.81)(0.5)(10^-6)/(1.7) = -2.45 x 10^-3 m/s. The belt moves up the slope at 2.45 mm/s.

Problem 4: wake behind a triangle, U\_in = 3 m/s, u\_out = 2 - cos(pi y) for |y| < 1

- (a) Mass: U\_in (2 H\_in) = integral from -1 to 1 of (2 - cos(pi y)) dy = 4 - 0 = 4. H\_in = 4/6 = 0.667 m.
- (b) Momentum: D = rho\[U\_in^2 (2 H\_in) - integral u\_out^2 dy\].
- integral (2 - cos)^2 dy = integral (4 - 4 cos + cos^2) dy = 8 - 0 + 1 = 9.
- U\_in^2 (2 H\_in) = 9(4/3) = 12. D = 1.2(12 - 9) = 3.6 N/m.

Problem 5: reservoirs with a turbine, D = 0.3 m, epsilon = 0.2 mm, l = 30 m, H = 8 m, P = 10 kW

- Energy from A to B surfaces: H = h\_L + h\_T, h\_T = P/(gamma Q).
- Sum K\_L = 0.5 + 1.0 + 4(0.2) = 2.3 (four elbows in the figure). epsilon/D = 6.67 x 10^-4.
- 8 = (f(100) + 2.3) V^2/19.62 + 10000/(9810(0.0707) V).
- Iterate with Haaland: f = 0.0184 at V = 2.02 m/s (Re = 6.1 x 10^5), h\_T = 7.14 m, h\_L = 0.86 m.
- A second root also satisfies the equation: V = 4.92 m/s, f = 0.0181, h\_T = 2.93 m, h\_L = 5.07 m.
- Q = 0.143 m^3/s (low flow root) or 0.348 m^3/s (high flow root). State both.

## Common mistakes and property values

Mistakes seen in recent homework, check each before finalizing:

- Using width instead of length in Re\_l for a flat plate.
- Forgetting to double friction drag when both sides of a plate are wetted (helicopter blades, signs), or doubling when only the hull bottom is wetted.
- Using the laminar C\_D when Re\_l is above 5 x 10^5; use the transitional formula.
- Reading C\_D for the wrong curve on Fig 9.21/9.23 (sphere vs cylinder, smooth vs rough); state the Re used and the value read.
- Adding an exit loss K = 1.0 when the pipe discharges to a free jet (use the exit velocity head instead), or missing it when the pipe enters a tank.
- Miscounting elbows; recount from the figure and state the count.
- Using gage pressure in a cavitation problem; p\_v is absolute.
- Sign of the gravity term in N-S on a slope; define x direction first.
- Dropping the side outflow in a CV around a body inside fixed straight walls (only zero when sides follow streamlines).
- Measuring hydrostatic depth to the wrong point (hinge vs centroid vs top edge).
- Unit slips: mm to m, ft vs in, kPa vs Pa, hp = 550 ft lb/s.

Properties commonly given:

| Fluid | rho | mu | nu | Notes |
| --- | --- | --- | --- | --- |
| Water 10 C | 999.7 kg/m^3 | 1.307 x 10^-3 Pa s | 1.307 x 10^-6 m^2/s | p\_v = 1.23 kPa abs |
| Water 20 C | 998.2 kg/m^3 | 1.002 x 10^-3 Pa s | 1.004 x 10^-6 m^2/s | p\_v = 2.34 kPa abs |
| Water 60 F | 1.94 slug/ft^3 | 2.34 x 10^-5 lb s/ft^2 | 1.21 x 10^-5 ft^2/s | gamma = 62.4 lb/ft^3 |
| Air 15 C | 1.23 kg/m^3 | 1.79 x 10^-5 Pa s | 1.46 x 10^-5 m^2/s | standard air |
| Air 59 F | 2.38 x 10^-3 slug/ft^3 | 3.74 x 10^-7 lb s/ft^2 | 1.57 x 10^-4 ft^2/s | standard air |

Roughness epsilon: drawn tubing 0.0015 mm; commercial steel 0.045 mm (0.00015 ft); galvanized iron 0.15 mm (0.0005 ft); cast iron 0.26 mm (0.00085 ft); concrete 0.3 to 3 mm.

Typical K\_L: sharp entrance 0.5, reentrant 0.8, well rounded 0.04; exit to tank 1.0; threaded 90 deg elbow 1.5; flanged 90 deg elbow 0.3; flanged 45 deg elbow 0.2; globe valve open 10; gate valve open 0.15. Use values given in the problem over these.

Recent homework answers to sanity check methods: pump power with 250 ft head, 500 ft pipe = 155 hp; filter loop Q = 0.0494 ft^3/s; smooth pipe D for 20 kW, 1 m^3/s = 0.927 m; reservoir pipe D for 26 cfs, 44 ft drop = 1.63 ft; cavitation inlet length = 20.7 m; fan loop power = 329 kW; Studio 7 cylinder C\_D = 0.138.
