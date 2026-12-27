# Project Planning

## Plan Architecture

- Macro design (a few pages or one table that outline the whole game before full production; the details come later)
- Rolling-wave planning (detail near-term work thoroughly; keep distant milestones coarse)
- Concentric development (build the core well first, then add ring after ring, so that there is something to show whenever time runs out)
- Go, kill, hold, recycle (the four answers a review gate can give: go on, stop for good, wait, or do the last stage again)
- Levels of done (one author's scale for how far a feature should go for now: it can be judged, it is joined to the rest, it could ship, it is polished; work may stop at any of them)
- Circuit breaker (timebox cap that halts runaway work for re-scoping rather than silently extending)
- Feature creep (extras that nobody planned keep coming in)
- Frozen show (theater: from a set day before the opening, nothing in script, music, or stage is changed anymore; software calls it a freeze)

## Backlog Flow

- Icebox vs. active backlog (parked ideas kept off the active delivery queue)
- Work-in-progress (WIP) limits (cap concurrent started-but-unfinished items within defined workflow start and finish boundaries to reduce cycle time and multitasking)
- Flow metrics (work-item age as elapsed time since start for an open item, cycle time from start to finish, and throughput as count finished per interval across explicit start and finish boundaries)
- Little's Law (under steady-state flow with consistent start and finish boundaries, average cycle time equals average WIP divided by average throughput; not a deterministic formula for one item)
- Pull vs. push scheduling (start work only when downstream capacity opens)
- Theory of Constraints / Drum-Buffer-Rope (pace intake to the system bottleneck)
- Weighted Shortest Job First / WSJF (Cost of Delay divided by job duration)
- Definition of Ready (minimum clarity required before work enters active delivery)
- Definition of Done (explicit shared completion criteria and scope; one contributor marking a task done covers only its declared acceptance scope, not dependent integration or release)

## Critical Path Scheduling

- Critical Path Method / CPM (longest dependent task chain setting minimum project duration)
- Float / slack (how long a task can slip without delaying the milestone)
- Critical Chain buffers (centralized project and feeding buffers replacing padded task estimates)
- RAID log (Risks, Assumptions, Issues, Dependencies register)

## Estimation

- Planning fallacy (people expect their own plan to run on time although they know that similar ones ran late)
- Outside view / reference class (a guess from what similar projects really took, not from the plan itself)
- Three-point estimation vs. PERT (optimistic, most likely, and pessimistic duration inputs for schedule-risk ranges vs. one fixed weighting heuristic; state distribution and weighting explicitly and ground in historical evidence where available)
- Planning poker (everybody shows a guess at the same moment, then people explain, and the group guesses again)
- Evidence-based scheduling (one maker's method: each person's old guesses, set against the real times, give a range of possible dates)

## Decision Authority

- Directly Responsible Individual / DRI (single named owner with final decision authority)
- RACI matrix (Responsible, Accountable, Consulted, Informed role clarity)
- Consent decision (a plan passes when nobody sees harm in it for the shared aim; liking it is not needed)
- Rough consensus (every objection was answered, though not every one was followed)
- Lazy consensus (silence until a set day counts as a yes)
- Braintrust (one animation studio's term: experienced equals give notes on unfinished work and have no power to order changes)
- Nominal group vs. brainstorming group (people collect ideas alone and pool them vs. call them out together; average advantages for pooled individual ideation are moderated by group size, written vs. spoken mode, and facilitation)

## Team Sustainability

- Crunch (prolonged overtime to reach a date; observational game-industry surveys report correlation with poorer self-reported outcomes, though survey correlations are not causal proof)
- Psychological safety (people on a team can admit a fault or ask for help without being punished for it)
- Social loafing (people try less hard in group work than alone, above all when their own part cannot be seen)
- Bus factor (how few unavailable people stall the project)

## Review Cadence

- Premortem (imagine that the project has failed, then say why)
- Retrospective vs. project postmortem (a regular look back while the work goes on vs. one when it is over; game makers often publish theirs)
- Retrospective prime directive (read aloud first: everybody did the best they could with what they knew at the time)
