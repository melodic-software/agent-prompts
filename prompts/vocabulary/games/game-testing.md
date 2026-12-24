# Game Testing

## Is the Build Worth Testing

- Build smoke test (a short run from end to end, for each new build, that shows whether deeper testing is worth it; not the demand test of the same name)
- Blocker (a fault that makes further testing of this build pointless; others say it for a fault that stops the release)
- Clean machine (a computer without the maker's tools and libraries, so that a missing part shows up)
- Golden-path test (tries one feature the way it should go; what can go wrong gets smaller, cheaper tests)

## Naming and Reporting a Fault

- Repeatability (in how many tries out of how many the fault appeared)
- Bug advocacy (one teacher's term: write the report so that somebody wants to repair the fault and cannot wave it away)
- Soft lock (the game still runs and answers, but the player can no longer go on)
- Clipping between models (things stick through one another; in sound the word means a signal cut off at its limit)
- Lost graphics context (the browser takes the graphics card away in the middle of play, and the game has to build its pictures again)
- Correlated randomness (dice that should be independent follow one another because they started from the same seed)

## After the Repair

- Confirmation test vs. regression test (is the fault gone? vs. did the change break something else?)
- Rule of three for clean tries (after n tries without the fault, its true rate is probably below 3 in n; ten clean tries prove little)
- Recurring bug (one that comes back in later updates after it was called fixed)

## Machines That Play

- Monkey test (a program sends random button presses to see whether the game breaks; the same seed repeats the same run)
- Return-and-explore agent (a test player that goes back to a place it has reached and searches on from there, to learn which places can be reached at all)
- Curiosity-driven test agent (a learning program that is rewarded for finding something new, so that it covers more of the map)
- Sync test (one computer steps back, plays the same moment again, and compares; a difference warns that two players' matches would drift apart)
- Checking vs. testing (one school keeps apart comparing a result with a rule, which a machine can do, and learning about the game by trying it; others call both testing)

## Choosing What to Test

- Risk-based testing (first whatever is likely to go wrong and would do the most damage)
- Device fragmentation (so many screens, system versions, and parts that a game can run on one phone and fail on another)
