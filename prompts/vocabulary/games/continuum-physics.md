# Continuum Physics

## Fluid Solvers

- Navier-Stokes advection-diffusion-projection operator splitting
- Marker-and-Cell (MAC) staggered velocity grids
- Semi-Lagrangian, MacCormack, and BFECC advection schemes
- Jacobi, Gauss-Seidel, and multigrid pressure-Poisson projection
- Vorticity confinement (preserving small-scale rotational eddies)
- Courant-Friedrichs-Lewy (CFL) timestep stability condition
- Smoothed Particle Hydrodynamics (SPH) density and pressure forces
- Position-Based Fluids (PBF) incompressibility constraints
- Smoothing-kernel radius, XSPH artificial viscosity, and surface tension
- PIC / FLIP / APIC hybrid particle-grid velocity transfer
- Material Point Method (MPM) for elastoplastic continuum media (snow, mud, foam)
- Depth-averaged Shallow-Water Equations (SWE) and virtual-pipe flux columns
- CPU/GPU Gerstner and FFT wave-height query synchronization for buoyancy hulls

## Deformable Solids, Cloth, and Rods

- Structural, shear, and dihedral-bending cloth mesh constraints
- Compliance-weighted XPBD sub-stepping for stiff inextensible cloth
- Long-Range Attachment (LRA) tether constraints (preventing over-stretching)
- Cloth self-collision, spatial-hash proximity checks, and body capsule proxies
- Aerodynamic cloth drag and normal-projected wind-field forces
- Tetrahedral Finite Element Method (FEM) volumetric soft bodies
- Neo-Hookean and corotational elasticity with volume preservation
- Cosserat torsion-aware rods (strands, cables, foliage stems, hair)
- Two-way rigid-deformable contact coupling

## Granular Fracture Dynamics

- Multi-phase falling-sand cellular automata (solids, liquids, gases, powders)
- Angle of repose, lateral liquid dispersion, and gas buoyancy rules
- Thermal phase transitions (melting, freezing, vaporization, combustion)
- Dirty-chunk sleep rectangles and alternating scan-parity traversal
- Discrete Element Method (DEM) contact-force granular packs
- Drucker-Prager granular plasticity and cohesion yield criteria
- Pre-fractured Voronoi and boolean cell authoring vs. runtime fracture slicing
- Connectivity-graph stress and strain propagation across structural bonds
- Load-bearing detachment and unsupported-island collapse checks
- Hierarchical intact-chunk clustering until bond-impulse failure thresholds

## Fluid-Body Dynamics

- Airfoil angle of attack (AoA) and chord-line flow alignment
- Lift and drag polar curves (`C_L` / `C_D`) across Reynolds regimes
- Aerodynamic stall onset, post-stall buffeting, and control-surface authority
- Leading-edge vortex (LEV) and delayed stall
- Clap-and-fling and wake capture (unsteady flapping-wing lift)
- Strouhal number (oscillating-propulsion efficiency regime)
- Center-of-pressure vs. center-of-mass longitudinal stability margin
- Ground-effect lift boost and induced-drag reduction near surfaces
- Magnus spin-induced lateral force on rotating projectiles
- Archimedes displaced-volume buoyancy via submerged mesh or pontoon sampling
- Metacentric height and hydrostatic righting moment (roll/pitch stability)
- Added-mass hydrodynamic inertia, hull form drag, and high-speed planing lift
