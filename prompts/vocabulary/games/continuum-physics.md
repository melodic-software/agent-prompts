# Continuum Physics

## Fluid Solvers

- Eulerian vs. Lagrangian simulation (fixed grid cells, where liquid stays incompressible but splashes blur away, vs. moving particles, which keep splashes but compress easily)
- Independent vs. interacting particles (pass through one another, cheap, vs. push on near neighbors, which must be searched for at each step; say which you need)
- Navier-Stokes operator splitting into advection, diffusion, and projection (one time step in parts: carry the flow along, spread motion by viscosity, correct it to keep volume; water can often skip viscosity)
- Marker-and-Cell / MAC staggered velocity grids
- Semi-Lagrangian, MacCormack, and BFECC advection schemes
- Volume loss / mass loss (a coarse or long liquid simulation slowly shrinks and thin splashes vanish; ask for volume conservation, not just more water)
- Jacobi, Gauss-Seidel, and multigrid pressure-Poisson projection
- Vorticity confinement (preserving small-scale rotational eddies)
- Natural convection / thermal buoyancy (hot gas rises and draws cool air in below, stretching a flame into a teardrop; without gravity a flame is a sphere)
- Vorticity (how fast a fluid spins at each point; it comes from the simulation itself, so use it to place foam, sparks, or detail where the flow churns)
- Courant-Friedrichs-Lewy / CFL timestep stability condition
- Smoothed Particle Hydrodynamics / SPH density and pressure forces
- Position-Based Fluids / PBF incompressibility constraints
- Viscosity vs. surface tension (resistance to flowing, as in honey, vs. a skin that pulls into beads and widens holes in thin sheets; set the two separately)
- Sheets, ligaments, and droplets (thrown liquid thins to a sheet, pulls into strands, then beads into drops; without strands it looks like loose particles)
- Smoothing-kernel radius, XSPH artificial viscosity, and surface tension
- PIC vs. FLIP vs. APIC hybrid particle-grid velocity transfer (how liquid particles trade speed with a pressure grid: PIC dulls motion, noisy FLIP suits big rough water, APIC small or thick fluids)
- Material Point Method / MPM for elastoplastic continuum media (snow, mud, foam)
- Fluid surfacing / surface reconstruction from particles (one smooth skin over simulated liquid points, so they do not look like beads: a full mesh or, cheaper, only the side in view)
- Metaballs (round shapes that melt into one smooth surface when close; a cheap way to make particles look like slime without a full liquid simulation)
- Depth-averaged Shallow-Water Equations / SWE and virtual-pipe flux columns
- CPU/GPU Gerstner and FFT wave-height query synchronization for buoyancy hulls
- Whitewater / spray, foam, and bubbles (particles added in a second pass where water churns: spray flies, foam rides the surface, bubbles rise; the main water can stay coarse)
- Art-directed simulation / controlled simulation (the physics still runs while added forces or target shapes steer it; use no more force than needed, or it looks unnatural)
- Guided liquid simulation / guide shape (hand animation or a cheap coarse run sets the big motion; only a thin layer over it is solved in detail and stays close to it)
- Relaxation zone / boundary blending (at its edge a simulation fades into the simpler motion around it; match speed and direction there, not only the look)

## Deformable Bodies

- Rigid body vs. soft body (keeps its shape, like a rock or shard of glass, vs. bends and tends to spring back, like flesh or rubber; decide before choosing a solver)
- Elastic vs. plastic deformation (springs back to shape vs. stays bent or dented once past a limit; set that limit for each material, or sheet metal acts like rubber)
- Damage evolution / stiffness degradation (once damage starts, a material weakens bit by bit, so it sags and stretches before it lets go; for slow tearing or collapse)
- Structural / stretch, shear, and dihedral-bending cloth constraints (resist lengthening, skewing, and folding; low bend stiffness wrinkles finely, high gives fewer, larger folds)
- Cloth mesh resolution / particle distance (folds cannot be finer than the simulated mesh; for small wrinkles, refine it, which is slower, or add a wrinkle normal map)
- Compliance-weighted XPBD sub-stepping for stiff inextensible cloth
- Rest length / rest shape (the size or form a simulated object tries to return to; set cloth's a little longer and it buckles into natural folds)
- Long-Range Attachment / LRA tether constraints (preventing over-stretching)
- Pin vs. glue constraint (chosen points follow a fixed or moving target vs. nearby surfaces stick together, for good or until pulled past a set limit)
- Adhesion / sticky contact (touching surfaces resist being pulled apart, so flesh, mud, or wet cloth peels away bit by bit instead of popping loose)
- Cloth self-collision, spatial-hash proximity checks, and body capsule proxies
- Aerodynamic cloth drag and normal-projected wind-field forces
- Simulation mesh vs. render mesh (physics moves a coarse shape that drives a detailed one; smooth or refine the detailed one without a new run, then check for clipping)
- Tetrahedral Finite Element Method / FEM volumetric soft bodies
- Neo-Hookean and corotational elasticity with volume preservation
- Cosserat torsion-aware rods (strands, cables, foliage stems, hair)
- One-way vs. two-way coupling (one simulation moves another and feels nothing back, fine if the reaction is slight, vs. both react, as when a crate dents a cushion)
- Monolithic vs. partitioned coupling (one solver handles fluid and solid together vs. separate, reusable solvers trade results, which can go unstable when the solid is light)

## Granular Fracture Dynamics

- Multi-phase falling-sand cellular automata (solids, liquids, gases, powders)
- Angle of repose, lateral liquid dispersion, and gas buoyancy rules
- Thermal phase transitions (melting, freezing, vaporization, combustion)
- Flame sheet / diffusion flame (fuel burns only where it meets oxygen, in a thin shell around a darker core; an evenly glowing fire looks fake)
- Flame tilt / flame angle (wind leans and lengthens flames over the fuel ahead and preheats it, so the look and the direction of spread should agree)
- Pyrolysis (heat turns a solid into flammable gas, and the gas burns; show steam, then smoke, then flames slightly off the surface, not glued to it)
- Dirty-chunk sleep rectangles and alternating scan-parity traversal
- Discrete Element Method / DEM contact-force granular packs
- Drucker-Prager yield criterion, granular plasticity, and cohesion (grains hold until a sliding push beats friction plus stickiness, then flow; near-zero stickiness for dry sand, more for damp sand)
- Fracture pattern (wood splits along the grain, struck window glass cracks in rays and rings, concrete breaks into chunks; one pattern for all looks false)
- Voronoi or boolean pre-fracturing vs. dynamic / runtime fracture (cut beforehand into ready pieces, cheap but blind to where the hit lands, vs. cut at the impact, costlier)
- Connectivity-graph stress and strain propagation across structural bonds
- Stress concentration / stress riser (force crowds at inner corners, notches, holes, and small contact points; start cracks and dents there, or damage looks arbitrary)
- Buckling (a tall, thin part under load suddenly bows sideways, well before its material would be crushed; show the bow first, then the collapse)
- Progressive collapse and unsupported-island checks (a lost support overloads its neighbors, which fail in turn; after each break, recheck loads and drop any piece cut off from support)
- Hierarchical intact-chunk clustering until bond-impulse failure thresholds

## Fluid-Body Dynamics

- Quadratic drag vs. linear damping (fast bodies in air: twice the speed, four times the drag, vs. a simple engine setting: twice the speed, twice the drag; can look floaty)
- Entrainment (a jet or plume pulls the surrounding air into itself, so it widens and thins as it travels; let nearby dust and smoke be drawn in too)
- Airfoil angle of attack / AoA and chord-line flow alignment
- Lift and drag `C_L` / `C_D` polar curves across Reynolds regimes
- Aerodynamic stall onset, post-stall buffeting, and control-surface authority
- Leading-edge vortex / LEV and delayed stall
- Clap-and-fling and wake capture (unsteady flapping-wing lift)
- Strouhal number (oscillating-propulsion efficiency regime)
- Center-of-pressure vs. center-of-mass longitudinal stability margin
- Ground-effect lift boost and induced-drag reduction near surfaces
- Magnus spin-induced lateral force on rotating projectiles
- Archimedes displaced-volume buoyancy via submerged mesh or pontoon sampling
- Metacentric height and hydrostatic righting moment (roll/pitch stability)
- Added-mass hydrodynamic inertia, hull form drag, and high-speed planing lift
