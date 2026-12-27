# Game Testing

## Is the Build Worth Testing

- Build smoke test (a short run from end to end, for each new build, that shows whether deeper testing is worth it; not the demand test of the same name)
- Blocker (a fault that makes further testing of this build pointless; others say it for a fault that stops the release)
- Clean machine (a computer without the maker's tools and libraries, so that a missing part shows up)
- Golden-path test (tries one feature the way it should go; what can go wrong gets smaller, cheaper tests)
- Still frame vs. live build proof (a static screenshot or marketing still shows one rendered picture and does not establish live execution, frame stability, input response, or playable loop health)

## Naming and Reporting a Fault

- Repeatability (in how many tries out of how many the fault appeared)
- Bug advocacy (one teacher's term: write the report so that somebody wants to repair the fault and cannot wave it away)
- Soft lock (the game still runs and answers, but the player can no longer go on)
- Clipping between models (things stick through one another; in sound the word means a signal cut off at its limit)
- Correlated randomness (dice that should be independent follow one another because they started from the same seed)

## After the Repair

- Confirmation test vs. regression test (is the fault gone? vs. did the change break something else?)
- Rule of three for clean tries (after n tries without the fault, its true rate is probably below 3 in n; ten clean tries prove little)
- Recurring bug (one that comes back in later updates after it was called fixed)

## Machines That Play

- Monkey test (a program sends random button presses to see whether the game breaks; the same seed repeats the same run)
- Automated reachability testing (a computer player goes back to places it has reached and searches on from there, to learn which places can be reached at all)
- Curiosity-driven test agent (a learning program that is rewarded for finding something new, so that it covers more of the map)
- Sync test (one computer steps back, plays the same moment again, and compares; a difference warns that two players' matches would drift apart)
- Checking vs. testing (one school keeps apart comparing a result with a rule, which a machine can do, and learning about the game by trying it; others call both testing)
- Automated playtest (a program plays the way a person would and reports what broke; it says nothing about fun)

## Choosing What to Test

- Risk-based testing (first whatever is likely to go wrong and would do the most damage)
- Device fragmentation (so many screens, system versions, and parts that a game can run on one phone and fail on another)

## Soak Stability

- 24-hour stability and memory-leak soak testing
- Headless bot fuzzing and automated traversal sweeps
- Deterministic replay capture for bug reproduction
- Crash minidumps, symbol servers, and automated stack bucketing
- Save-file backward-compatibility and schema-migration QA
- Corrupt-save, power-loss, and mid-write recovery testing
- Suspend-resume, sleep-wake, and controller-disconnect stress checks
- Frame-pacing, shader-stutter, and cold-boot hitch profiling

## Platform Certification

- Platform certification and technical-requirements compliance (the console maker's own test before release)
- Platform cert edge cases (license revocation, storage-full / sign-out save)
- Platform cert runtime gates (suspend-resume timeouts, UGC blocklists)
- Age-rating content review and regional compliance audits
- Localization, font-fallback, and RTL / CJK truncation QA
- Accessibility-compliance verification passes
- Release bug-bar sign-off (zero ship-blocker or data-loss defects)
