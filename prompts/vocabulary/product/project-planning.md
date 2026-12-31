# Project Planning

## Plan Architecture

- Macro design (a few pages or one table that outline the whole game before production; micro design, the detail, follows just before a part is built)
- Iron triangle / triple constraint (scope, time, and cost pull on each other; say which is fixed and which may give, or quality pays for it)
- Fixed price vs. time and materials (the maker carries extra cost, so define what counts as a change, vs. the client pays for hours and materials, delays too)
- Work breakdown structure / WBS (the finished product, not the team, is split until each part, listed once, can be checked alone and given to one owner)
- Problem decomposition / divide and conquer (a problem too hard to solve whole is split until each piece has a known method, then the answers are joined; a WBS splits the product)
- Reduction to a known problem (restate the task as one already solved, such as finding the shortest route, and use its proven method instead of a homemade one)
- Process map / process flowchart (draw every step as it is really done, with who does it and what it hands on; missing, repeated, or misplaced steps then show)
- Known unknowns / R&D backlog (walk the whole design first and list all that nobody knows how to do yet; each entry becomes a small experiment)
- Prior-art search / literature review (before inventing a method, search by the field's terms for papers and code on the same problem; in patent law, a check that an idea is new)
- Build vs. buy / make or buy (look first for a ready-made part to use or adapt; build only what it cannot do or what sets the work apart, and count the upkeep of both)
- Boring technology vs. innovation tokens (tools with well-known limits and failures as the default vs. a small fixed number of new tools, kept for what makes the project special)
- Trade study / trade-off study (agree on the criteria first, judge a wide range of workable options by them, and record why each was kept or dropped)
- Bake-off (rival tools, models, or suppliers are tested side by side on your own real work and scored against measures agreed beforehand)
- Rolling-wave planning (detail near-term work thoroughly; keep distant milestones coarse)
- Working backward / reverse planning (fix the end result or the due date first, then go back step by step to find what each earlier step must deliver, and by when)
- Concentric development (build the core well first, then add ring after ring, so that there is something to show whenever time runs out)
- Go, kill, hold, recycle (the four answers a review gate can give: go on, stop for good, wait, or do the last stage again)
- Levels of done (one author's scale of how far a feature goes for now: judgeable, integrated, shippable, or polished; work may stop at any level)
- Incremental vs. iterative development (add pieces vs. rework existing ones; plan both)
- Circuit breaker (timebox that ends late work for re-scoping; in software, cuts off failing calls)
- Scope creep / feature creep (unplanned extras keep coming in while date and budget stay; weigh each: refuse it, defer it, or pay with time, money, or a cut elsewhere)
- Development hell (a project sits stalled before production, often for years, over money, legal, or creative trouble; set a date to move on or stop)
- Frozen show (theater: from a set day before the opening, nothing in script, music, or stage is changed anymore; software calls it a freeze)

## Backlog Flow

- Icebox vs. active backlog (parked ideas kept off the active delivery queue)
- Work-in-progress / WIP limits (cap concurrent started-but-unfinished items within defined workflow start and finish boundaries to reduce cycle time and multitasking)
- Flow metrics (elapsed open work-item age, start-to-finish cycle time, and throughput count per interval across explicit start and finish boundaries)
- Little's Law for backlog flow (in steady-state flow across consistent boundaries, average cycle time equals average WIP / throughput; not per-item deterministic)
- Pull vs. push scheduling (start work only when downstream capacity opens)
- Theory of Constraints / Drum-Buffer-Rope (the bottleneck sets the pace: keep a small queue before it, start work only as fast as it finishes, and improve it before any other step)
- Suboptimization (improving one part can make the whole worse, as when one step gets easier but its work lands on a later one; judge by the end result)
- Weighted Shortest Job First / WSJF (Cost of Delay divided by job duration)
- Definition of Ready (minimum clarity before work enters delivery; optional in Scrum; use it to ask, not as a gate)
- Definition of Done (shared completion criteria; marking a task done covers only its declared acceptance scope, not dependent integration or release)

## Critical Path Scheduling

- Critical Path Method / CPM (longest dependent task chain setting minimum project duration)
- Float / slack (how long a task can slip without delaying the milestone)
- Long-lead item (a part or material that takes so long to get that it must be ordered before the rest to keep the schedule; list these first)
- Contingency reserve (time and money held back for trouble that past work shows is likely; size it from the listed risks and past jobs, and expect to spend it)
- Critical Chain buffers (centralized project and feeding buffers replacing padded task estimates)
- RAID log (Risks, Assumptions, Issues, Dependencies register)
- Technology readiness level / TRL (from 1, a basic idea, through proof of concept to 9, proven in real use; drops again when the system or setting changes)
- Proof of concept vs. pilot project (a rough test that shows only whether the idea can work vs. a small real run that shows time, cost, and faults before the full one)
- Fallback position (for each unproven part, a method known to work is named in advance, with the finding that makes the team switch to it)

## Estimation

- Planning fallacy (people expect their own plan to run on time although they know that similar ones ran late)
- Outside view / reference class (a guess from what similar projects really took, not from the plan itself)
- Three-point estimation vs. PERT (optimistic, most-likely, pessimistic inputs for risk ranges vs. a fixed weighting rule; state distribution, weights, and historical basis)
- Effort vs. duration (hours somebody must work vs. time from start to finish, unattended machine runs included; report both, since one hides the other)
- Planning poker (everybody shows a guess at the same moment, then people explain, and the group guesses again)
- Evidence-based scheduling (one maker's method: each person's old guesses, set against the real times, give a range of possible dates)

## Decision Authority

- Directly Responsible Individual / DRI (single named owner with final decision authority)
- RACI matrix (Responsible, Accountable, Consulted, Informed role clarity)
- Commander's intent (a short statement of the purpose and the end result that counts, so that people can choose another way when the plan stops fitting)
- Consent decision (a plan passes when nobody sees harm in it for the shared aim; liking it is not needed)
- Rough consensus (every objection was answered, though not every one was followed)
- Lazy consensus (silence until a set day counts as a yes)
- Braintrust (one animation studio's term: experienced equals give notes on unfinished work and have no power to order changes)
- Nominal group vs. brainstorming group (ideating alone then pooling vs. calling out together; pooled-ideation gains depend on group size, written vs. spoken mode, and facilitation)

## Team Sustainability

- Crunch (prolonged overtime for a deadline; observational industry surveys link it to poorer self-reported outcomes, without proving causality)
- Psychological safety (people on a team can admit a fault or ask for help without being punished for it)
- Social loafing (people try less hard in group work than alone, above all when their own part cannot be seen)
- Bus factor / truck factor (how few departures stall the project)

## Review Cadence

- Premortem (imagine that the project has failed, then say why)
- Retrospective vs. project postmortem (a regular look back while the work goes on vs. one when it is over; game makers often publish theirs)
- Retrospective prime directive (read aloud first: everybody did the best they could with what they knew at the time)
