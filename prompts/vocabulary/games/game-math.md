# Game Math

## Spatial Transforms

- Coordinate handedness (left-handed vs. right-handed systems)
- Basis conversions and up-axis conventions (Y-up vs. Z-up)
- Homogeneous coordinates and 4×4 TRS transform matrices
- Transform composition order (T·R·S column-vector vs. S·R·T row-vector)
- Local-to-world and world-to-local matrix inversion
- Parenting / parent constraint vs. position constraint (moves and turns with its carrier, like a sword in a hand, vs. follows its position but never turns with it, like the sky around a camera)
- Normal-matrix inverse-transpose transformation
- Degrees of freedom (the separate ways a thing can move: in 3D, a free solid body has three slides and three turns, a hinge one turn; lock the unwanted ones)
- Euler / Tait-Bryan angles and gimbal lock (two of three turn axes line up, so a pan becomes a roll near straight up or down; use quaternions)
- Unit quaternions and axis-angle rotation representation
- Dual quaternions (rigid-transform interpolation without scale shear)
- Quaternion SLERP vs. NLERP and shortest-arc hemisphere alignment
- Swing-twist quaternion decomposition
- Shortest-path `[-pi, pi]` angle wrapping and angular deltas
- Orthonormal basis construction (Gram-Schmidt, look-at framing)

## Continuous Interpolation

- Linear interpolation `lerp`, inverse lerp, and value remapping
- Smoothstep, smootherstep, and custom shaping polynomials
- Frame-rate-independent exponential damping (`1 - exp(-lambda * dt)`)
- Critically damped spring-damper analytic integration
- Closed-loop vs. open-loop control (measures the result and keeps correcting, as cruise control or a PID controller does, vs. never checks, so a disturbance goes uncorrected)
- Quadratic and cubic Bézier curves (De Casteljau evaluation)
- Cubic Hermite splines (position-and-tangent control)
- Catmull-Rom and centripetal interpolating splines (a smooth curve through every given point; turns per-frame blade positions into an arc, not a polygon)
- B-splines and NURBS curve evaluation
- Spline / path following (a tube, road, or camera runs along a curve set by a few control points, so moving a point reshapes all that follows it)
- Arc-length parameterization and constant-speed lookup sampling
- Frenet-Serret and rotation-minimizing parallel-transport frames
- Lissajous curve (a looping line drawn by two swings at right angles; their speed ratio sets the shape, so animate ratio or phase, not the line)
- Bilinear, trilinear, and bicubic grid interpolation

## Analytic Geometry

- Dot product projections and cross product surface normals
- Align to normal (an object's up axis turns to point straight out of the surface, its normal, so rocks and props sit flush on a slope; keep trees upright)
- Back-face orientation and polygon winding order (CW vs. CCW)
- Ray-primitive intersection tests (plane, sphere, slab AABB, and Möller-Trumbore triangle)
- Line-segment closest-point and capsule-capsule distance queries
- Point-in-polygon and convex-hull half-space tests
- Barycentric triangle coordinates and surface-attribute interpolation
- 2D and 3D analytic signed distance fields / SDFs
- SDF boolean CSG operations (union, intersection, subtraction)
- Smooth-minimum `smin` polynomial and exponential SDF blending
- Surface gradient / finite-difference SDF normals
- Frustum plane extraction and sphere / AABB frustum culling tests

## Discrete Grids

- Axial, cube, and offset hexagonal grid coordinates
- Pointy-top vs. flat-top hex layout and cube-coordinate rounding
- Hex-grid distance, ring, spiral, and line-drawing algorithms
- Isometric diamond-grid projection and screen-to-tile picking
- Bresenham line rasterization (one cell per major-axis step)
- Supercover and voxel-DDA grid traversal (every crossed cell)
- Morton / Z-order space-filling curves for spatial locality
- 2D discrete Fast Fourier Transform / FFT and frequency-domain spectral filtering
- Discrete finite-difference grid operators (gradient, divergence, curl, Laplacian)

## Quasi-Random Sampling

- Low-discrepancy Halton / Sobol quasi-random sampling (even spawn and loot distribution)

## Numerical Stability

- Floating-point precision loss and catastrophic cancellation
- Integration drift / accumulated error (small errors add up step by step until a position, angle, or picture is far off; correct it regularly against a fixed reference)
- Floating origin / camera-relative coordinates (avoiding 32-bit float jitter)
- Reversed-Z NDC depth precision (floating-point far-plane distribution)
- Relative vs. absolute epsilon tolerances for geometry predicates
- Robust orientation predicates and degenerate-triangle guards
- Denormal, NaN, and infinity sanitization barriers
- Deterministic fixed-point Q-format and integer math libraries
