# Game Physics

## Collision Detection Pipeline

- Broad-phase vs. narrow-phase collision (a quick, rough search for bodies that might touch vs. the exact test of those bodies)
- Sweep-and-prune / SAP
- Dynamic AABB tree / BVH
- Spatial hash broad-phase
- Bounding volumes (AABB, OBB, sphere, capsule)
- Convex hull / k-DOP bounds
- Approximate convex decomposition / ACD
- Convex vs. concave / triangle-mesh collision shape (no dents, so fit for moving bodies, vs. follows every hollow, so for fixed scenery; build a hollow moving thing from several convex ones)
- Separating Axis Theorem / SAT
- Gilbert-Johnson-Keerthi / GJK
- Expanding Polytope Algorithm / EPA
- Minkowski difference
- Continuous collision detection / CCD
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
- Extended Position-Based Dynamics / XPBD
- Featherstone reduced-coordinate articulated-body solvers (Articulated Body Algorithm)
- Warm starting
- Baumgarte stabilization
- Split impulse
- Mass vs. inertia tensor vs. center of mass (how hard a body is to push vs. to turn about each axis vs. its balance point; set that point low and a car tips over less easily)
- Linear and angular velocity
- Instantaneous center of rotation / moving pivot (a body rolling without slipping turns about its contact point; when it tumbles, move the pivot to each new edge, or it skids)
- Gravity scale (multiplies gravity for one object; lower it if a fall is too quick to follow, raise it if falls feel floaty; match similar objects)
- Impulse vs. force (one instant change of speed, for a hit or explosion, vs. a push at every physics step; an impulse sent every frame ties speed to frame rate)
- Restitution / bounciness (share of speed kept after a bounce: 0 lands dead, 1 loses nothing; what should feel heavy needs almost none and a quick stop)
- Static and dynamic friction / Coulomb friction cone
- Physical material / surface type (a label on a surface that sets friction and bounce, and by which the game picks footstep sounds and impact marks)
- Simulation islands
- Local vs. cross-platform determinism (same inputs, same result on one machine and build vs. on any computer; enough for test replays vs. needed for lockstep across machines)
- Island sort-order and SIMD cross-platform determinism hazards
- Sleeping / island deactivation

## Joint Constraints

- Hinge / revolute joints
- Ball-and-socket joints
- Swing-twist ragdoll angular limits
- Slider / prismatic joints
- Distance / spring-damper constraints
- Natural frequency and resonance (a weight on a spring swings at its own rate, faster if stiff, slower if heavy; pushes timed to it build a huge swing unless damped)
- Breakable joint vs. joint motor limit (comes apart once the load passes a set force vs. caps how hard a powered joint can push; weaken the joint that should fail first)
- Joint motor / joint drive (a force that turns a joint toward a set speed or angle, so a tail or limb acts by itself yet still reacts to collisions)
- Center-of-pressure / CoP balance recovery and support-polygon stability for articulated bodies

## Time Integration

- Semi-implicit / symplectic Euler integration
- Verlet integration
- Runge-Kutta / RK4 integration (smooth unconstrained ballistics / orbits)
- High-frequency decoupled physics sub-stepping (240–480 Hz deterministic simulation ticks decoupled from render frame rate for vehicle suspension and stiff contacts)

## Kinematic Controllers

- Static vs. kinematic vs. dynamic rigid bodies (never moves vs. is moved only by code or animation, yet pushes others vs. is moved by forces; drive one, let the rest react)
- Trigger volumes (notice what enters or leaves them but stop nothing)
- Character controller capsule sweep
- Collide-and-slide / depenetration
- Ground snapping / moving platform attachment
