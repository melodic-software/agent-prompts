# Video Streaming

## Video Coding and Frame Structure

- Containers vs. codecs
- Elementary streams / multiplexing and demultiplexing
- Chroma subsampling (4:4:4, 4:2:2, 4:2:0)
- Color-matrix, primaries, and transfer signaling (CICP / NCLX)
- Full-range vs. limited-range luma
- Closed vs. open GOP structure
- Keyframes (IDR / I / P / B frames) and seekability
- Motion estimation and motion compensation
- Intra vs. inter prediction
- In-loop deblocking / sample adaptive offset (SAO) filtering
- Hardware vs. software encode / decode / zero-copy render pipelines

## Rate Control and Quality Engineering

- Constant Rate Factor (CRF) / Constant QP (CQP)
- Variable bitrate (VBR) vs. constant bitrate (CBR)
- Two-pass encoding
- VBV / HRD buffer constraints
- Adaptive bitrate ladders
- Per-title / convex-hull encoding
- Scene-cut detection
- Perceptual video quality metrics (VMAF, SSIM / MS-SSIM, PSNR)
- Compression artifacts (blocking, ringing, mosquito noise)
- Temporal pumping / banding

## Adaptive Bitrate Packaging and Delivery

- Adaptive bitrate streaming (ABR)
- Segmented media delivery / fragmented CMAF containers
- Manifest / playlist signaling
- Byte-range vs. discrete segment addressing
- Keyframe alignment across renditions
- ABR selection algorithms (throughput-based, buffer-based, hybrid)
- Startup latency vs. rebuffer ratio
- Low-latency chunked transfer (LL-HLS / LL-DASH)
- Partial segments / live edge / DVR sliding window
- Common encryption (CENC) / DRM key rotation
- Server-side ad insertion (SCTE-35) / closed captions / timed text

## Synchronization, Timing, and Real-Time Transport

- Audio-video (A/V) synchronization
- Presentation timestamps (PTS) / decode timestamps (DTS)
- Timebase / clock drift compensation
- Constant frame rate (CFR) vs. variable frame rate (VFR)
- Frame-rate conversion / telecine (3:2 pulldown) / deinterlacing
- Real-time transport protocol (RTP / RTCP)
- Jitter buffer
- Forward error correction (FEC)
- NACK / PLI / FIR keyframe recovery
- Simulcast vs. scalable video coding (SVC)
- Bandwidth estimation / congestion control
