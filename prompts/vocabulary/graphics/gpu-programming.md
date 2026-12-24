# GPU Programming

## GPU Memory Bindings

- Descriptor sets, bind-group layouts, and pipeline-layout compatibility
- Push / root constants vs. uniform buffers (UBO) and storage buffers (SSBO)
- `std140` and `std430` struct alignment, stride, and padding rules
- Uniform buffer dynamic offsets for draw-stream parameter slicing
- Staging and ring-buffer host-to-device upload streams
- Multi-frame-in-flight fence synchronization and per-frame ring reclamation
- Async GPU-to-CPU readback queues without pipeline-flush stalls
- Zero-engine and browser GPU device-lost detection and resource recreation (the system or browser takes the graphics card away while the program runs, and the program has to notice and load its pictures again)
- Device-pixel-ratio (DPR) canvas-resize and swapchain target synchronization
- External video, canvas, and hardware-surface texture zero-copy import
- Persistent buffer mapping and explicit cache-flush / invalidate coherency

## Compute Primitives

- Compute workgroup dispatch sizing and subgroup/wave occupancy alignment
- Shared workgroup memory (LDS) tiling and bank-conflict avoidance
- Execution and memory barriers (workgroup, storage-buffer, texture visibility)
- GPU parallel prefix-sum (Blelloch / Kogge-Stone scan)
- Parallel stream compaction and indirect-argument count emission
- Indirect compute dispatch driven by GPU-side work counts
- GPU-driven per-instance hierarchical foliage LOD selection (multi-tier hero geometry to billboard impostors via compute culling and indirect draws)
- GPU parallel radix sort and Morton-code spatial reordering
- Ping-pong double-buffered compute passes for iterative simulation kernels
- Atomic contention mitigation via workgroup-local pre-reduction
- Software rasterization (a program on the graphics card draws the shapes itself instead of the fixed triangle hardware; can be faster for tiny triangles and very thin hair)
- Fullscreen-triangle post-process dispatch (avoiding quad diagonal helper overhead)

## Shader Precision Hygiene

- Portable shader IR (SPIR-V) cross-compilation vs. direct WGSL / GLSL authoring
- Specialization constants and link-time dead-code elimination (limiting variant bloat)
- Quad-helper-lane derivative artifacts (`dFdx` / `dFdy`) across divergent branches
- Explicit texture-gradient and explicit-LOD sampling in non-uniform control flow
- Half-precision (`fp16`) ALU throughput optimization vs. dynamic-range overflow hazards
- Branch divergence, wave-lane masking, and loop scalarization
- Fast-math reassociation, `NaN`/`Inf` propagation, and denormal-flush hazards
- Invariant position outputs (`invariant` qualifier) preventing multi-pass Z-fighting
- Bit-packing and octahedral normal encoding for compact buffer bandwidth

## Sparse Voxel Structures

- Sparse Voxel Octrees (SVO) for hierarchical volumetric geometry
- Sparse Voxel Directed Acyclic Graphs (SVDAG) for memory-deduplicated subtrees
- Two-level voxel brickmaps (coarse pointer grid + dense leaf bricks)
- Clipmap-cascaded voxel grids centered on moving cameras
- Occupancy-bitmask and hierarchical distance-field empty-space skipping
- 3D Digital Differential Analyzer (DDA) ray-marching traversal
- Bit-packed voxel material palettes and per-brick streaming residency
- Dirty-brick incremental remeshing and greedy face-merging updates
