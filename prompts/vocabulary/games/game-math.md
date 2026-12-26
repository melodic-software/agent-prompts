# Game Math

## Coordinates, Transforms, and Rotations

- Coordinate handedness (left-handed vs. right-handed systems)
- Up-axis conventions (Y-up vs. Z-up) and basis conversions
- Homogeneous coordinates and 4×4 TRS transform matrices
- Transform composition order (T·R·S column-vector vs. S·R·T row-vector)
- Local-to-world and world-to-local matrix inversion
- Normal-matrix inverse-transpose transformation
- Euler / Tait-Bryan angles and gimbal lock
- Unit quaternions and axis-angle rotation representation
- Dual quaternions (rigid-transform interpolation without scale shear)
- Quaternion SLERP vs. NLERP and shortest-arc hemisphere alignment
- Swing-twist quaternion decomposition
- Shortest-path angle wrapping (`[-pi, pi]`) and angular deltas
- Orthonormal basis construction (Gram-Schmidt, look-at framing)

## Interpolation, Damping, and Curves

- Linear interpolation (`lerp`), inverse lerp, and value remapping
- Smoothstep, smootherstep, and custom shaping polynomials
- Frame-rate-independent exponential damping (`1 - exp(-lambda * dt)`)
- Critically damped spring-damper analytic integration
- Quadratic and cubic Bézier curves (De Casteljau evaluation)
- Cubic Hermite splines (position-and-tangent control)
- Catmull-Rom and centripetal interpolating splines
- B-splines and NURBS curve evaluation
- Arc-length parameterization and constant-speed lookup sampling
- Frenet-Serret and parallel-transport (rotation-minimizing) frames
- Bilinear, trilinear, and bicubic grid interpolation

## Analytic Geometry and Distance Primitives

- Dot product projections and cross product surface normals
- Polygon winding order (CW vs. CCW) and back-face orientation
- Ray-plane, ray-sphere, ray-AABB (slab), and ray-triangle (Möller-Trumbore) tests
- Line-segment closest-point and capsule-capsule distance queries
- Point-in-polygon and convex-hull half-space tests
- Barycentric triangle coordinates and surface-attribute interpolation
- 2D and 3D analytic signed distance fields (SDFs)
- SDF boolean CSG operations (union, intersection, subtraction)
- Smooth-minimum (`smin`) polynomial and exponential SDF blending
- Surface gradient / finite-difference SDF normals
- Frustum plane extraction and sphere / AABB frustum culling tests

## Discrete Grids and Numerical Stability

- Axial, cube, and offset hexagonal grid coordinates
- Pointy-top vs. flat-top hex layout and cube-coordinate rounding
- Hex-grid distance, ring, spiral, and line-drawing algorithms
- Isometric diamond-grid projection and screen-to-tile picking
- Bresenham line rasterization (one cell per major-axis step)
- Supercover and voxel-DDA grid traversal (every crossed cell)
- Morton / Z-order space-filling curves for spatial locality
- 2D discrete Fast Fourier Transform (FFT) and frequency-domain spectral filtering
- Discrete finite-difference grid operators (gradient, divergence, curl, Laplacian)
- Floating-point precision loss and catastrophic cancellation
- Floating origin / camera-relative coordinates (avoiding 32-bit float jitter)
- Reversed-Z NDC depth precision (floating-point far-plane distribution)
- Low-discrepancy quasi-random sampling (Halton/Sobol) for even spawn and loot distribution
- Relative vs. absolute epsilon tolerances for geometry predicates
- Robust orientation predicates and degenerate-triangle guards
- Denormal, NaN, and infinity sanitization barriers
- Deterministic fixed-point Q-format and integer math libraries
