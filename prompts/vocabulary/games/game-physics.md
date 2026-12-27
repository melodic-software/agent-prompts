# Game Physics

## Collision Detection Pipeline

- Broad-phase vs. narrow-phase collision (a quick, rough search for bodies that might touch vs. the exact test of those bodies)
- Sweep-and-prune (SAP)
- Dynamic AABB tree / BVH
- Spatial hash broad-phase
- Bounding volumes (AABB, OBB, sphere, capsule)
- Convex hull / k-DOP bounds
- Approximate convex decomposition (ACD)
- Separating Axis Theorem (SAT)
- Gilbert-Johnson-Keerthi (GJK)
- Expanding Polytope Algorithm (EPA)
- Minkowski difference
- Continuous collision detection (CCD)
- Conservative advancement (rotational CCD)
- Swept time-of-impact / TOI anti-tunneling
- Speculative contacts
- Raycast vs. shapecast / sweep query (a straight line vs. a shape moved along one, each reporting what it hits)
- Overlap queries
- Batched / async spatial queries
- Collision layers / bitmasks

## Rigid-Body Dynamics

- Contact manifolds
- Contact caching / persistence
- Sequential impulse / Projected Gauss-Seidel / PGS solver
- Extended Position-Based Dynamics (XPBD)
- Featherstone reduced-coordinate articulated-body solvers (Articulated Body Algorithm)
- Warm starting
- Baumgarte stabilization
- Split impulse
- Mass / inertia tensor / center of mass
- Linear and angular velocity
- Impulse vs. force
- Restitution (bounciness)
- Static and dynamic friction / Coulomb friction cone
- Physical material / surface type (a label on a surface that sets friction and bounce, and by which the game picks footstep sounds and impact marks)
- Simulation islands
- Island sort-order and SIMD cross-platform determinism hazards
- Sleeping / island deactivation

## Joint Constraints

- Hinge / revolute joints
- Ball-and-socket joints
- Swing-twist ragdoll angular limits
- Slider / prismatic joints
- Distance / spring-damper constraints
- Joint motor limits / breakable joints
- Center-of-pressure / CoP balance recovery and support-polygon stability for articulated bodies

## Time Integration

- Semi-implicit / symplectic Euler integration
- Verlet integration
- Runge-Kutta / RK4 integration (smooth unconstrained ballistics / orbits)
- High-frequency decoupled physics sub-stepping (240–480 Hz deterministic simulation ticks decoupled from render frame rate for vehicle suspension and stiff contacts)

## Kinematic Controllers

- Static vs. kinematic vs. dynamic rigid bodies
- Trigger volumes (notice what enters or leaves them but stop nothing)
- Character controller capsule sweep
- Collide-and-slide / depenetration
- Ground snapping / moving platform attachment
