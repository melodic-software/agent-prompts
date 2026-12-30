# GPU Programming

## GPU Memory Bindings

- Descriptor sets, bind-group layouts, and pipeline-layout compatibility
- Push / root constants vs. UBO uniform buffers and SSBO storage buffers
- `std140` and `std430` struct alignment, stride, and padding rules
- Uniform buffer dynamic offsets for draw-stream parameter slicing
- Staging and ring-buffer host-to-device upload streams
- Multi-frame-in-flight fence synchronization and per-frame ring reclamation
- Async GPU-to-CPU readback queues without pipeline-flush stalls
- Zero-engine and browser GPU device-lost detection and resource recreation (the system or browser takes the graphics card away mid-run; get a new device and rebuild every buffer, texture, and shader)
- Device-pixel-ratio / DPR canvas-resize and swapchain target synchronization
- External video, canvas, and hardware-surface texture zero-copy import
- Persistent buffer mapping and explicit cache-flush / invalidate coherency

## Compute Primitives

- Compute workgroup dispatch sizing and subgroup/wave occupancy alignment
- Shared workgroup memory / LDS tiling and bank-conflict avoidance
- Execution and memory barriers (workgroup, storage-buffer, texture visibility)
- GPU parallel prefix-sum (Blelloch / Kogge-Stone scan)
- Parallel stream compaction and indirect-argument count emission
- Indirect compute dispatch driven by GPU-side work counts
- GPU-driven per-instance hierarchical foliage LOD selection (multi-tier hero geometry to billboard impostors via compute culling and indirect draws)
- GPU parallel radix sort and Morton-code spatial reordering
- Ping-pong double-buffered compute passes for iterative simulation kernels
- Atomic contention mitigation via workgroup-local pre-reduction
- Software rasterization, two meanings (slow drawing on the CPU without graphics hardware vs. a GPU program that can beat fixed hardware on tiny triangles and thin hair)
- Fullscreen-triangle post-process draw (avoiding quad diagonal helper overhead)

## Ray-Tracing Pipeline

- Hardware ray tracing / ray queries
- Acceleration structures (BVH / BLAS / TLAS)
- GPU BVH construction and traversal (SAH, LBVH, wide stackless nodes)
- Ray-tracing shader stages (raygen, intersection, any-hit, closest-hit, miss)
- Shader Binding Table / SBT (maps geometry instances and ray types to shader records)
- Shader Execution Reordering for ray-tracing coherence
- Wavefront vs. megakernel path tracing (split sorted stages vs. single divergent kernel)
- Curve and analytic ray-tracing primitives (native strand curves and custom AABB intersection)
- Motion-blurred BVH (time-sampled acceleration structures for moving geometry)

## Shader Precision Hygiene

- Portable SPIR-V shader IR cross-compilation vs. direct WGSL / GLSL authoring
- Specialization constants and link-time dead-code elimination (limiting variant bloat)
- Screen-space partial derivatives `ddx`/`ddy`, `dFdx`/`dFdy`, and `fwidth` (quad-helper-lane finite differences driving mip selection, procedural AA, and divergent-branch artifacts)
- Explicit texture-gradient and explicit-LOD sampling in non-uniform control flow
- Half-precision `fp16` vs. `fp32` shader arithmetic (doubled ALU throughput and lower VGPR register pressure vs. precision and overflow hazards)
- Static vs. dynamic shader branching and wave divergence (compile-time variant elimination vs. runtime SIMD lane masking and loop scalarization)
- Fast-math reassociation, `NaN`/`Inf` propagation, and denormal-flush hazards (one invalid result, as from dividing by zero, spreads as black or white pixels; fix its source, as fast math may drop checks for it)
- Invariant position outputs via `invariant` qualifier (preventing multi-pass Z-fighting)
- Bit-packing and octahedral normal encoding for compact buffer bandwidth

## Sparse Voxel Structures

- Sparse Voxel Octrees / SVO for hierarchical volumetric geometry
- Sparse Voxel Directed Acyclic Graphs / SVDAG for memory-deduplicated subtrees
- Two-level voxel brickmaps (coarse pointer grid + dense leaf bricks)
- Sparse hierarchical VDB volume grids (OpenVDB dynamic authoring trees vs. linearized GPU-resident NanoVDB buffers)
- Clipmap-cascaded voxel grids centered on moving cameras
- Occupancy-bitmask and hierarchical distance-field empty-space skipping
- 3D Digital Differential Analyzer / DDA ray-marching traversal
- Bit-packed voxel material palettes and per-brick streaming residency
- Dirty-brick incremental remeshing and greedy face-merging updates
