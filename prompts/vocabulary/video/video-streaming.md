# Video Streaming

## Video Compression

- Containers vs. codecs
- Video with alpha vs. packed alpha (the codec itself stores transparency vs. an ordinary video carries the mask as extra picture for a shader to apply)
- Mezzanine editing codecs vs. delivery distribution codecs (large files that lose almost nothing between steps vs. small ones made once, at the end)
- Elementary streams / multiplexing and demultiplexing
- Chroma subsampling (4:4:4, 4:2:2, 4:2:0)
- Color-matrix, primaries, and transfer signaling (CICP / NCLX)
- Dynamic HDR metadata (per-scene and per-frame tone-mapping curves)
- Full-range vs. limited-range luma
- Closed vs. open GOP structure
- Keyframes and seekability (IDR frames are clean seek points; I frames are intra-coded; P and B frames depend on other frames)
- Motion estimation and motion compensation
- Intra vs. inter prediction
- In-loop deblocking and sample adaptive offset / SAO filtering
- Hardware vs. software encode / decode / zero-copy render pipelines

## Rate Control

- Constant Rate Factor / CRF vs. Constant QP / CQP
- Variable bitrate / VBR vs. constant bitrate / CBR
- Two-pass encoding
- VBV / HRD buffer constraints
- Adaptive bitrate ladders
- Per-title / convex-hull encoding
- Scene-cut detection

## Perceptual Quality

- Perceptual video quality metrics (VMAF, SSIM / MS-SSIM, PSNR)
- Compression artifacts (blocking, ringing, mosquito noise; rain, sparks, and confetti break first, so test the busiest second at the final bitrate)
- Temporal pumping / banding

## Adaptive Delivery

- Adaptive bitrate streaming / ABR
- Segmented media delivery / fragmented CMAF containers
- Manifest / playlist signaling
- Byte-range vs. discrete segment addressing
- Keyframe alignment across renditions
- ABR selection algorithms (throughput-based, buffer-based, hybrid)
- Startup latency vs. rebuffer ratio
- Low-latency chunked transfer (LL-HLS / LL-DASH)
- Partial segments / live edge / DVR sliding window
- Common encryption / CENC and DRM key rotation
- Server-side ad insertion / SSAI with SCTE-35 splice markers
- Timed-text and caption standards (WebVTT, TTML, CTA-708 / CEA-708)

## Media Timing

- Audio-video synchronization / A/V sound offset (in television tests, viewers noticed sound about 45 ms early or 125 ms late, on average)
- Presentation timestamps / PTS vs. decode timestamps / DTS
- Timebase / clock drift compensation
- Constant frame rate / CFR vs. variable frame rate / VFR
- Interlaced vs. progressive video (each frame is two sets of alternating lines, often from different moments, vs. whole; deinterlace before masking)
- Frame-rate conversion, 3:2 pulldown telecine, and deinterlacing

## Real-Time Transport

- Real-time transport protocol (RTP / RTCP)
- Low-latency ingest and egress protocols (SRT, WHIP / WHEP)
- Jitter buffer
- Forward error correction / FEC
- NACK vs. PLI / FIR (reports lost packets, which may be resent vs. reports a damaged picture, or requires a full keyframe)
- Simulcast vs. scalable video coding / SVC
- Bandwidth estimation / congestion control
