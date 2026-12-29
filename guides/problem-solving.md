# Problem Solving

Methods for thinking through, investigating, deciding, testing and judging work of any kind, including games, software, graphics, film and video. The sections follow the order of work, but expect to go back: a failed test often returns you to the framing. Each entry gives the established term, what to do and why it works, and applies at any stage. For what happens at each stage of a product, see [Product Lifecycle](product-lifecycle.md); for the ordered steps of making a particular kind of thing, see [Production Pipelines](production-pipelines.md); for running agent sessions, see [Working with AI](working-with-ai.md).

## Contents

- [Problem Framing](#problem-framing)
- [Research](#research)
- [Decomposition](#decomposition)
- [Planning](#planning)
- [Prototyping](#prototyping)
- [Experimentation](#experimentation)
- [Solution Design](#solution-design)
- [Collaboration](#collaboration)
- [Evaluation](#evaluation)
- [Root Cause Analysis](#root-cause-analysis)
- [Continuous Improvement](#continuous-improvement)

## Problem Framing

Frame the problem before you choose a method, and again whenever the goal or the limits change, to produce a short brief of the goal, constraints, success criteria, open questions and agreed terms.

- **XY problem:** When a request or review note names a solution, look for the need behind it and offer a few distinct ways to meet that need. If the requested route is blocked, keep the need and reframe the problem: it may be far cheaper to move the background than the subject.
- **Commander's intent:** State the purpose, the desired end result and the outcomes to avoid, and leave the method open, because people who know the purpose can adapt when the plan breaks. If the method matters too, specify it in full instead of hinting at it.
- **Ubiquitous language:** Learn the exact terms of the field, agree on one meaning for each, and give amounts in units that survive a change of format, such as seconds instead of frames.
- **Exploration versus exploitation:** Say whether the work is searching for new options or carrying out the best known one. A search needs small, cheap loops and no promised result, while execution needs a plan; one set of rules for both harms each.
- **Acceptance criteria:** Before anyone proposes a solution or sees a result, agree on pass or fail conditions, their order of priority, and who or what will use the result. Criteria written afterward bend to fit whatever was made.
- **Hard constraints:** Separate the limits that cannot move from preferences, and derive every quantity that they already fix. Where few limits exist, set some yourself, such as a palette, a budget or a single rule of form, because a bounded search is often more inventive than an open one.
- **Iron triangle:** Scope, time and cost limit one another, and quality suffers when all three are fixed, so state which one may give. When time or money shrinks, reduce the number of parts and keep each remaining part complete.
- **Operating envelope:** Record the conditions in which each tool, method or asset works, and what it does worst. Shape the work to stay inside that envelope, and give what one method cannot do to another.
- **Perceptual fidelity:** Decide whether the target is the measured original or what people perceive and remember, and make every departure from reality deliberate. Get right the few features by which people recognize the subject, including its natural irregularity, because accuracy elsewhere adds cost but little belief.

## Research

Research before you commit to a method, and whenever looking can answer a question better than guessing, to produce sourced facts, known solutions and their known failures.

- **Prior art:** Find out who has already solved the problem, in your own archive or elsewhere, and where each solution falls short. Describe the need by its function instead of its field, because another trade may have a method for exactly that.
- **Primary source:** Trace a claim, file or quotation to its first source and best-quality version before you rely on it. Copies and summaries lose detail, and a label can be wrong even when the item is real.
- **Triangulation:** Accept an important claim only when evidence gathered by a different route agrees with it. Check that the sources do not share one origin, because circular reporting looks like agreement.
- **Epistemic status:** Label each statement as measured, inferred or assumed, say what each figure leaves out, and accept "unresolved" as an answer. The labels keep a plausible guess, including generated output, from passing as fact, and show which assumptions to test first.
- **Direct observation:** Study the exact subject at first hand and at length, and write down the few rules that govern its behavior. Copies of other people's work pass on their conventions, while the rules tell you why an imitation looks wrong.
- **Ground truth:** Before you invent values, use data recorded from real events, both to drive the work and to check it, and never check against the same data that you built from. Capture it at the source, finely enough to hold the smallest detail that matters, and without disturbing the behavior you are recording.
- **Reverse engineering:** Take work that impresses you apart step by step, commit to an explanation, and rebuild one piece to test it. Keep the rules and decisions that you uncover, and leave behind the surface and anything that only an old limitation forced.
- **Chesterton's fence:** Before you change, replace or remove something, find out why it is there and write down what must survive, including what it does silently. In someone else's codebase, brand or franchise, follow the conventions first and propose each departure openly.

## Decomposition

Break down any task that is too large or too uncertain to finish and check in one go, to produce pieces with clear boundaries that add up to the whole.

- **Divide and conquer:** Split a problem until each part can be finished and checked without further decisions, solve the parts separately, then combine them.
- **Separation of concerns:** Separate things that behave differently, such as exact parts from variable ones or facts from judgments, and handle each with the method that suits it.
- **Coupling and cohesion:** Place boundaries where parts interact least (loose coupling), and keep together whatever touches, moves or changes together (high cohesion). Every interaction that crosses a boundary must be specified, synchronized and tested.
- **Work breakdown structure:** Expand every line of the plan into all the parts, states and views that it implies, each with an owner and a method, until the parts cover the whole scope (the 100 percent rule). A short line can hide most of the work.
- **Stepwise refinement:** Bring the whole to the same rough level, approve its large structure, and only then add detail, first where errors show. Later polish cannot rescue a weak structure.
- **Idealized model:** Solve the simplest version that has a known answer, with its omissions written down, then restore one complication at a time. Each step then shows whether that one complication changes the answer.

## Planning

Plan once the parts are known, and again when the facts change, to produce an estimate, an order of work and a ranking of what deserves the most effort.

- **Back-of-the-envelope estimate:** Before you plan in detail, multiply a few rough numbers to see whether the idea is possible at all, and drop or reshape it if the answer misses the limit by a factor of ten. Budget separately for finishing, whose small problems can take as long as the main build. For a full estimate, see [Breakdown](product-lifecycle.md#breakdown).
- **Working backward:** Start from the required end state and derive each earlier step from what the next one needs. Make the source larger, finer or stronger than the delivery needs, to allow for what later steps will lose.
- **Critical path:** Map the dependencies and find the chain of dependent tasks with the longest total duration, because it sets the earliest possible finish. Settle the decisions that others rest on first, and start independent preparation early so that it runs in parallel.
- **Most constrained variable:** Settle first the item with the fewest workable options, and fit the flexible items to it. In the reverse order, the rigid item can invalidate everything already made.
- **Pareto principle:** A few elements often produce most of the effect, so fund those fully, keep the rest plain, and use any strong effect sparingly. Judge an element by how much of it people will experience, not by how important it feels to its maker.

## Prototyping

Prototype when neither research nor argument can settle a question cheaply, to produce an answer and a decision, not a product. For the prototypes used before production, see [Prototypes](product-lifecycle.md#prototypes).

- **Riskiest assumption test:** Imagine that the plan has failed and list the causes (a premortem), then rank the untested assumptions behind them by likelihood and damage. Test the worst one by itself first, because early failure is cheap and easy progress hides risk.
- **Proof of concept:** Show on a small case that the method works, then list every condition which that case avoided and test those next. Ask also what the method would prevent you from doing later.
- **Walking skeleton:** Build the thinnest version that runs from end to end and connects all the main parts before you finish any of them. Then add one untested part at a time, so that a failure points to its cause.
- **Throwaway prototype:** Settle one question with a quick, crude build, record the answer and start the real version clean. If the prototype will instead grow into the product (an evolutionary prototype), say so at the start, because its inputs and structure must then be sound.
- **Prototype fidelity:** Make a prototype accurate only in the quality under test, such as size, timing or points of contact, and leave the rest crude or let a hidden person simulate it (a Wizard of Oz test). Polish elsewhere costs time and draws comments away from the question.
- **Parallel prototyping:** Have several makers solve the same problem separately, or make many small variants, then compare them part by part, let evidence narrow the set, and combine the best. Independent starts reduce design fixation, the tendency to copy the first example along with its faults.
- **Pilot:** Run the whole process once at small scale on real work, and measure its duration, cost and faults. Use the figures to correct the method and to decide whether to commit to the full quantity.
- **Dry run:** Rehearse a costly or unrepeatable operation from start to finish with cheap stand-ins until its timing is reliable.

## Experimentation

Experiment when several causes or settings could explain or improve a result, to produce a recorded comparison that supports a decision.

- **Falsifiable hypothesis:** Before you run a test, write down the suspected cause, what it predicts, which result would prove it wrong, and which decision depends on the answer (preregistration). A test that cannot change a decision is not worth running, and a threshold chosen afterward favors the result you hoped for.
- **Controlled experiment:** Start from the best version of the current method, lock every other setting and change one factor, so that any difference larger than normal variation has one explanation. If factors may interact, vary them together in a planned factorial design.
- **Representative sampling:** Repeat the test on varied, typical cases, and report the failure rate and the cost per item, because one success may be luck. Loud complaints and the failures that you happen to notice are not a fair sample either.
- **Stopping rule:** Before you start, set the time, number of attempts or danger level that ends the run, with allowance for reaction time, and obey it. In the middle of the work, hope and past effort distort judgment.
- **Calibration:** Pass a known object, value or test pattern through the setup, measure how far the output departs from it, and correct for the difference before you trust the setup with anything unknown. Remove irrelevant variation from the input first, so that what still changes is the signal.
- **Laboratory notebook:** Record the inputs, settings, version, outcome and reason for every attempt while it happens, failures included, on one shared clock. Keep the raw data too, because a result that cannot be reproduced cannot be repaired, compared or improved later.
- **Parameter sweep:** Run a setting from none to plainly too much in labeled steps, even ones for a narrow range and multiples for a wide one, then sweep finely around the best result. Going too far once shows where the limit lies, and the just-noticeable difference, the smallest change that people detect, shows where to stop paying.
- **External validity:** Test with the devices, inputs, surroundings and care of real use, and list every way in which the test differs from it. Results from tidy conditions may not transfer.
- **Stress testing:** Test at full scale, beyond the expected load and under the least forgiving conditions together, until something fails. A pass shows only that the limit lies somewhere further on, and some behaviors appear only at size.
- **Safe-to-fail experiment:** Keep each failure small, isolated and quick to reset, and raise the risk in small steps after each clean pass. Let minor faults show and fix them early, because hidden ones build up into a large one.
- **Iteration time:** Measure the time from a change to its visible result, including the reset, and shorten it before you add content, with cheap checks ahead of costly ones. The number of attempts that fit in the schedule often decides the final quality.

## Solution Design

Design the solution once the facts and the main risks are known, to produce a choice of method and structure that others can build, change and undo. For protecting originals and keeping one master, see [Pipeline Principles](production-pipelines.md#pipeline-principles).

- **KISS principle (keep it simple):** List the ways to reach the same result in order of effort, and use the simplest one that holds up in real conditions. Name the job of each part and remove any that does not earn its place, because each extra part adds cost and a new place to fail.
- **Trade study:** Rule out the options that fail a hard constraint, then compare the rest on the same criteria and over their whole life, including rework, review and maintenance. Count also the work that each option would displace.
- **Break-even analysis:** Compare methods by setup cost plus cost per item times the number of items. A few items favor work by hand, while many justify a tool or a reusable system.
- **Build versus buy:** Combine what already exists before you build, and make only the part that is missing, including a tool whose absence would restrict the design. Check first for any requirement that the old case never had, because one can rule out reuse.
- **Technology maturity:** Carry whatever must not fail with proven methods, and confine novelty to one place where it adds something that people will notice. Judge a new tool on a small piece of the real work, and if the result must last, avoid effects that depend on being state of the art. For a scale, see [Feasibility](product-lifecycle.md#feasibility).
- **Mechanistic versus phenomenological model:** Decide whether to model the cause or reproduce only the visible result. Model the cause when the behavior must hold in many situations, and copy the appearance when it will be seen once or from one view.
- **Human in the loop:** Automate the repetitive bulk, expect it to be only nearly right, and keep every result open to correction by hand. Reserve human effort for difficult cases, for purpose and for taste, and count that time in the cost.
- **Mental model:** Make something new easy to grasp by fitting it to what people already know and do, showing what causes it, and introducing one new thing at a time. People predict a system from the model in their heads, so a visible cause does more than an explanation.
- **Modularity:** Build from parts that can be made, tested and replaced on their own, and join small tools with thin adapters. For a special case, add a variant instead of altering a part that others share.
- **Interface contract:** Before parallel work begins, fix the exact format, dimensions, names and timing where two parts meet, and what each side may still change. State the tolerance too, because small errors add up along a chain (tolerance stack-up).
- **Orthogonality:** Use the smallest set of independent controls that covers every known case, each changing one thing only. Adjusting one then leaves the others intact, and new options combine without a special case for each pair.
- **Hierarchy of controls:** Remove a hazard or source of error first, then replace it with something safer, then block it by design, and rely on instructions and protective gear last. A limit built into the tool (mistake-proofing) works even when people forget, and automation needs its limits enforced from outside.
- **Last responsible moment:** Decide quickly what can be undone, and delay what cannot until waiting would itself remove an option. Before an irreversible step, set a condition that must be met, and protect whatever could never be recovered.
- **Decision log:** Record what you chose, what you rejected and the exact limit that ruled it out, with a date. Retest rejected ideas, defaults and inherited choices when that limit may have gone.
- **Fallback:** Secure a plain version that works, use it as the mark that the ambitious one must beat, and decide in advance what will make you switch back. Give every single point of failure a tested substitute, and leave a margin above the calculated need.
- **Change impact analysis:** Before you approve a change, list what depends on the thing you are changing: derived files, other users, and workarounds that people adapted to it. The edit itself is often the smallest part of the cost.
- **Technical debt:** Record every shortcut, what it depends on, and the condition for removing it. Until then it charges interest: each later change that touches it takes more effort.
- **Incubation:** When a focused attempt at a hard problem stalls, write down what failed, leave it, and return later. A break often loosens a wrong approach that more effort would only reinforce.

## Collaboration

Use these methods whenever more than one person or agent contributes, to produce separate work that fits together without rework.

- **Shared mental model:** Keep one current picture of the target in front of everyone, with an approved example and a working build to try. Separate decisions then serve the same result, while words alone leave each person with a different picture.
- **Conceptual integrity:** Give one person, or a very small group that agrees, the whole design and the right to refuse. A single consistent set of rules, whether realistic or stylized, serves the work better than a collection of good but unrelated ideas.
- **Comparative advantage:** Keep the work where your judgment changes the result most, and hand over the rest, even tasks that you do well. Match each remaining task to the person or tool that has proved most suitable for it.
- **Accountability:** Give each complete piece one accountable owner from start to finish, and agree in advance who leads and who yields where pieces meet. Every handoff adds coordination cost, so add one only for a clear gain.
- **Handoff:** Ask the recipient what they need before you start, then deliver a self-contained package that works without your own setup. State what is final, temporary or missing, what must match exactly, what is free, and why.
- **Actionable feedback:** Say what is wrong, where, by how much and in which direction, and show an example of what right looks like. "It isn't working" leaves the maker guessing.
- **Stop-work authority:** Let anyone who sees danger stop the work at once, and discuss it afterward. Pair risky actions with a watcher who has no other task, and give each go or no-go decision to whoever has the best live information, whatever their rank (deference to expertise).

## Evaluation

Evaluate at every checkpoint, from the first rough version to the delivered one, to produce a verdict backed by evidence and a ranked list of what to fix.

- **Independent verification:** Accept a claim only on evidence that you can inspect and that its maker does not control. Have work judged early by people who did not make it, and let its owner decide what to do with their findings.
- **Positive and negative controls:** Test the test: confirm that a check catches a planted fault (positive control) and passes a known good case (negative control) before you trust its verdict. For a model or simulation, reproduce a known result without tuning it to fit.
- **Analytic rubric:** Score a few named criteria separately, anchor each grade with a real example, and rescore some early items at the end to catch drift. Judging the idea apart from its execution, and each layer apart from the others, shows what to redo.
- **Side-by-side comparison:** Put the result beside the reference under identical conditions, step through both, and list each difference, because people miss even large changes from memory (change blindness). Compare with the reference and not with the last attempt, since a mediocre version looks good after a bad one (the contrast effect).
- **Blind evaluation:** Hide the maker, the method and the effort, mix in genuine or earlier examples, and collect votes before any discussion. To show that a copy matches an original, set in advance the smallest difference that matters and run enough trials to detect it, because a few guesses at chance level prove nothing.
- **Checklist inspection:** Make separate passes over the edges, joins, background and missing items with a list of known faults, because defects survive where nobody looks. Change the view, such as by mirroring, slowing or enlarging, to see past what you expect.
- **Internal consistency:** State in one sentence what is really happening, and check that every part follows from it, including scale and timing. A strong cause without its consequences, or an effect without a cause, breaks belief or trust even when each part is well made.
- **In-context review:** Judge the delivered form at the size, speed, distance and position in which people will meet it, among its neighbors. A part can look right alone and wrong in place, and a flaw found only in close inspection may not matter.
- **User testing:** Give the work to people from its real audience without an explanation, as in a usability test, playtest or test screening. Watch where they look, hesitate or improvise, ask what they understood and felt, and treat each misunderstanding as a fault in the work, not in the person.
- **Regression testing:** After every change, compare the result with the last approved version and list anything that changed without being the target. Keep a small fixed set of hard cases, so that versions and tools can be compared over time.
- **Defect triage:** Rank faults by severity, the harm each does, and by how many people will meet it and how soon, not by how easy it is to find. A cosmetic fault that nobody notices can wait; a hidden one that destroys work, money or safety cannot.
- **Weakest link:** Bring the worst part up to the agreed standard before you polish the best, because consistent quality convinces more than one excellent part. After each fix, ask what will fail next, and treat many small faults as one problem.
- **Satisficing:** Stop when the work meets the agreed standard, and require each further round to name the fault that it fixes. Compare late versions with earlier ones, because repeated revision can remove the life along with the flaws.

## Root Cause Analysis

Investigate when a result is wrong and the reason is not yet proved, to produce a demonstrated cause and a fix that keeps the fault from returning.

- **Failure signature:** Describe the kind of flaw before you explain it, and turn an impression into a measurement where you can. Each method fails in its own way, so the pattern points to the step that caused it.
- **Minimal reproducible example:** Recreate the fault with the fewest parts and recorded inputs, then add or remove one part at a time until it appears or disappears. A fault that you can trigger at will is one that you can prove fixed.
- **Fault isolation:** Look at one stage or layer at a time, with the untouched input and every intermediate result beside the output, to find where the fault enters. Compare a case that works with one that fails, and test the setting or context before you rebuild the part.
- **Differential diagnosis:** List several possible causes, predict the trace that each would leave, and look for evidence that tells them apart. Check the common causes first, and if none is confirmed, record the cause as unknown with the next test to run.
- **Fundamental attribution error:** Check the brief, the inputs, the time and the budget before you blame the person who did the work. A low first-pass yield, the share of work accepted without rework, often points to unclear instructions or weak tools.
- **Corrective action:** Fix a fault at the stage, tool or template that produces it, because a repair at the end costs more and must be repeated. When the same correction keeps coming back, change the process and add the failed case to its tests.
- **Repair-or-replace decision:** Sample the real condition in several places, and compare the cost of patching with that of rebuilding the whole part. Repair small, separate faults, replace when faults multiply or seams keep showing, and ignore sunk cost, the effort already spent.
- **Double-loop learning:** When fixes keep failing, stop adjusting and question the premise that they share. Check also whether the problem is ill-posed, for example because the input does not hold enough information to determine one answer.

## Continuous Improvement

Improve the way you work while a long task runs and again when it ends, while the details are fresh, to produce a method, tool or skill that makes the next task easier. For the review itself, see the retrospective under [Recurring Reviews](product-lifecycle.md#recurring-reviews).

- **Bottleneck:** Find the step that limits the whole and relieve it first, because speed gained elsewhere does not speed up the whole. Simplify costs that repeat for every item, group work that shares a setup, and limit work in progress, the number of items started but not finished.
- **Tacit knowledge:** Turn what experts do by feel into short, ordered steps, written in the same session and including the dead ends. Have someone else follow them on a low-risk piece, which exposes gaps and removes dependence on one person.
- **Standard work:** Turn the best known method into a template with fixed settings, give it to everyone who makes matching parts, and replace it when someone proves a better one. When the same question or manual check keeps returning, build a tool that lets anyone answer it.
- **Reuse library:** Keep good parts, settings and tools in a cleaned, tagged library, and look there before you make anything new. When you repeat an item, vary its timing, angle or scale so that the copy does not show.
- **Deliberate practice:** Choose one weakness, work on it at the edge of your ability with prompt feedback, and write down exactly where each piece falls short; repetition without feedback tends to strengthen existing habits, good or bad. Beginners often recognize good work before they can make it, so expect that gap and close it by finishing a steady volume of small pieces.
