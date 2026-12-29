# Product Lifecycle

How a product goes from first idea to its last day, for software, games, film, television, animation and visual effects together. "Life cycle" here has its systems engineering meaning: the stages of a thing from [concept to retirement](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model), each closed by a decision. It does not mean the marketing product life cycle, which tracks [sales through introduction, growth, maturity and decline](https://openstax.org/books/principles-marketing/pages/9-3-the-product-life-cycle). Each stage has a purpose, its activities ("Do"), its outputs ("Deliver"), the decision that ends it ("Gate") and working advice. For the order in which a kind of work is made, see [Production Pipelines](production-pipelines.md); for methods that hold at any stage, see [Problem Solving](problem-solving.md); for running agent sessions, see [Working with AI](working-with-ai.md). Definitions of single terms are in the [vocabulary](../prompts/vocabulary/README.md).

## Contents

- [Stage Crosswalk](#stage-crosswalk)
- [Recurring Reviews](#recurring-reviews)
- [Concept](#concept)
- [Pre-Production](#pre-production)
- [Production](#production)
- [Finishing](#finishing)
- [Release](#release)
- [Operation](#operation)
- [Retirement](#retirement)
- [Gates Across Fields](#gates-across-fields)
- [Stage Order](#stage-order)
- [False Friends](#false-friends)

## Stage Crosswalk

The seven names in the first column are neutral labels, chosen because "production", "alpha" and "release" mean different things in each field. The other columns give the names each field uses for itself.

| Stage | Software | Games | Film | Television | Animation | Visual effects vendor |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Concept | Discovery, concept definition | Concept, initial concept design | Development | Development, sometimes a pilot | Development | Breakdown, bidding |
| 2 Pre-Production | System definition, prototyping, "alpha" in UK government | Pre-production, design | Pre-production, "prep" | Pre-production, writers' room | Pre-production | Design, previs, techvis |
| 3 Production | Development, realization, build | Production, up to alpha | Principal photography, "the shoot" | Principal photography, episode by episode | Asset creation, then shot production | On-set capture, turnover, shot production |
| 4 Finishing | Preview, public beta, release candidate | From alpha through beta and certification to gold | Post-production: editing, then finishing | Post-production, delivery | Post-production | Finals, delivery to the conform |
| 5 Release | Launch, general availability, live | Launch | Distribution, theatrical release | Transmission, streaming premiere | Distribution | None of its own |
| 6 Operation | Live, maintenance, support | Live operations | Later release windows | Repeats, returning series, sales | Later windows, merchandise | None of its own |
| 7 Retirement | Deprecation, end of support, decommissioning | Delisting, server shutdown | Rights expiry, archive | Rights expiry, archive | Archive | Archive, or deletion on the client's order |

- **Sources by column:** software from the [systems engineering body of knowledge](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model) and the UK government's [discovery](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works), [alpha](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works), [beta](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) and [live](https://www.gov.uk/service-manual/agile-delivery/how-the-live-phase-works) phases; games from [UK tax guidance](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010500), an [engine maker's course](https://learn.unity.com/tutorial/the-real-time-production-cycle) and a [publishing milestone schedule](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/); film from [UK tax guidance](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400) and a [film school](https://vfs.edu/news/film-production-stages); television from [UK tax guidance](https://www.gov.uk/hmrc-internal-manuals/television-production-company-manual/tpc10130); animation from [a studio's published process](https://disneyanimation.com/process/) and a [UK skills body](https://www.screenskills.com/media/nzln2lpk/2756-animation-career-map-interactive-feb25-final.pdf); visual effects from an [industry handbook](https://api.pageplace.de/preview/DT0400.9781040448106_A63309857/preview-9781040448106_A63309857.pdf) and an [archive study](https://opus.lib.uts.edu.au/bitstream/10453/148877/2/02Whole.pdf).
- **Nested life cycles:** A visual effects vendor, a localization team or a pilot episode runs its own small cycle inside the parent's. What the film calls post-production [is the vendor's main production phase](https://opus.lib.uts.edu.au/bitstream/10453/148877/2/02Whole.pdf). State whose stage you mean.
- **Library flows:** The [guided flows](../prompts/vocabulary/flows/README.md) in this library number their stages 0 to 5 and are written for loading vocabulary, not for naming a project phase. Stage 0 is Concept. Stages 1 and 2 are usually Pre-Production, 3 is Production, 4 is Finishing and 5 covers Release with early Operation. The video flow differs: it cuts while shooting and reaches picture lock in its Stage 2, masters in Stage 3 and checks quality in Stage 4. The flows do not cover Retirement.

## Recurring Reviews

These controls recur at every stage; each stage section describes its own gate.

- **Decision gate** (stage gate, go or no-go): Decide to [proceed, stay in the stage, re-scope or terminate](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model). Before the stage begins, set the pass criteria and name who decides; commit money only to the next stage. A conditional pass lists its open items, each [to be cleared within an agreed time](https://www.nasa.gov/reference/3-0-nasa-program-project-life-cycle/).
- **Baseline:** Schedule when layout, style and scope each become a [formally approved version](https://sebokwiki.org/wiki/Baseline_%28glossary%29). After that, use **change control**: log each request with its own cost, time and effect on finished work, and decide before anyone acts on it.
- **Creative intent check:** Write the original idea in one or two sentences at the start. At every review, compare the work with it and report drift.
- **Item approval:** Approve each asset, shot or feature separately. The next step starts from the approved file, never from a rebuilt copy.
- **Notes round:** Review a numbered version in short, regular sessions. Name one approver, who merges all comments into one consistent list of numbered corrections and returns it to the maker. The maker changes only what was called out. After a set number of rounds, review the brief instead of the work.
- **Retrospective:** After each [project, phase or iteration](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf), record what helped and what hindered, and change one working practice before the next begins. The review of a whole project is under [Lessons](#lessons).

## Concept

**Purpose:** find out, cheaply and with a tiny team, whether the idea is worth making. Spending is still [speculative](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400): nobody has yet decided to go ahead.

- **Do:** [learn who the audience is, what it needs and which constraints apply](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works); explore directions; outline [the concept and its commercial case](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010500); take an [option on underlying rights](https://www.gov.uk/hmrc-internal-manuals/film-production-company-manual/fpc50030) instead of buying them; test the hardest assumption.
- **Deliver:** a pitch or treatment (film, television, games) or a problem statement with success measures (software); a rough budget and schedule; a list of rights needed; a ranked list of risks. A visual effects vendor delivers a [script breakdown with a ballpark estimate](https://workflow.deganz.co.nz/relationships/vfx/).
- **Gate:** the **greenlight**, called a commission or series order in television and an award in visual effects. Pass when a named audience wants it, the hardest part looks feasible, the rights can be obtained, a decision maker owns it and the next stage is funded. Film is greenlit [when finance is found](https://www.gov.uk/hmrc-internal-manuals/film-production-company-manual/fpc50030). A government service may [stop at the end of discovery](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works), and that is a valid result.

### Direction

- **Discovery:** Research the users, the problem and the constraints before proposing anything. If the brief arrives as a finished solution, [restate it as the problem to be solved](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works); see [Problem Framing](problem-solving.md#problem-framing). UK government guidance gives 4 to 8 weeks as typical.
- **Design space exploration:** Cross two or three attributes in a grid of quick variants, look at all of them together, then choose a direction to refine.
- **Core fantasy:** Write one sentence on what the audience gets to be, do or feel. For a sequel, port or adaptation, take it from what people loved in the original, and test every idea and cut against it.
- **Opposite version:** When following a loved predecessor, sketch its opposite as well as a bigger version. The opposite avoids a direct comparison.
- **Escalation:** For a work built on one idea, list what each return adds, twists or raises before building. A short list means a short work.
- **Visual metaphor:** Before asking for a generic effect, name the idea it stands for, take the story's own metaphor literally, and derive shape, material and motion from it.

### Feasibility

- **Design to constraints:** Choose theme, setting and scope inside the [hard constraints](problem-solving.md#problem-framing) and what the tools and team already do well.
- **Producibility:** Develop the idea and its method together. For every scene or feature, state how it will be made and its hardest risk; change ideas that have no good answer.
- **Technology readiness level:** Rate each key method on the [nine-level scale](https://www.nasa.gov/directorates/somd/space-communications-navigation-program/technology-readiness-levels/), from basic principles observed to proven in use. Test the least ready one with today's tools before planning around it; if it fails, redesign or park the idea.
- **Uncanny valley** (the [unease that nearly human figures cause](https://spectrum.ieee.org/the-uncanny-valley)): If the budget cannot finish realism convincingly, commit to stylized shape and movement together from the start.

### Pitch

- **High concept:** State the premise in [one simple sentence](https://utpress.utexas.edu/9780292790919/). In an "X meets Y" pitch, say what is taken from each work and check that the crossing does not already exist.
- **Treatment:** Write the story or design in prose as [the basis of the script](https://www.wga.org/uploadedFiles/contracts/mba20.pdf#page=30) or specification. Settle subject, characters, conflict and intended feeling there, and approve it before recruiting or choosing methods.
- **Tone sample:** Draw one representative scene in full. It proves a tone that words cannot and exposes the problems the project must solve.
- **Mood image or target image:** Label every pitch picture as one or the other, and never publish a mood image as a promise of the finished product.
- **Bake-off:** Give several makers the same brief for a short, paid pitch or hard sample. Choose one and expand it in stages, or stop if none works.

## Pre-Production

**Purpose:** settle the design, the plan and the method [after the decision to go ahead](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400) and before change becomes expensive.

- **Do:** prototype and [test the riskiest assumptions](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works); lock the look, story or architecture; break the work down, estimate it and schedule it; hire, cast and scout; set up tools; clear rights.
- **Deliver:** final script or design document; [storyboard or animatic](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400); style guide and approved designs; costed breakdown and schedule; a [vertical slice](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) or a walking skeleton (the thinnest version that runs end to end); a proven toolchain.
- **Gate:** the **production greenlight**. In games it releases [the full team](https://www.sloperama.com/advice/lesson10.html); film and television often have no named approval here, and the first day of principal photography marks the change; UK government services pass an [alpha assessment](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works). Pass when the riskiest assumption has been tested, one representative piece has been through the real process to the intended quality, its measured cost multiplied by the full count fits the budget, every unsolved problem has an owner, and rights and consents are signed. Live action usually cannot finish a scene in advance; camera tests, a costed schedule and a locked script stand in for it.

### Vision

- **Design pillars:** Give the project [a few stated principles](https://gamedesignskills.com/game-design/design-pillars/) that every decision serves, so that smaller choices settle themselves. One can be as narrow as a single kind of line into which every subject is translated. Flag choices that break them.
- **Look before tools:** Approve the target look before choosing tools, so that tool defaults do not become the design.
- **Realism target:** Mark the project's place on the scale from documentary realism to invention, with reference works at each end. Try one design in three versions along the scale, then write the choice into the brief so that reviewers can tell choices from mistakes.
- **World logic:** Before designing an invented place or object, write two or three sentences on the forces and makers that produced it. Derive shapes and materials from them.
- **Visual development:** Explore many cheap designs, keep that art apart from production art, and plan a second design round for when the design is seen moving and in context.
- **Signature look:** Rule out what the team cannot do well, combine a few influences, and write the look as a short list of fixed choices.
- **Production bible:** Keep one shared reference for each character, world or product: look, behavior, proportions and forbidden choices, with what would justify an exception. Let it settle disputes.
- **Target image:** Give every department the same approved picture of the result.
- **Reference match:** Rebuild one key reference image exactly to learn its materials, light and lens. Use the recovered recipe as the standard.
- **Color script:** Paint one small panel for each key moment, in order, and approve how color, light and mood progress before any full-size work.
- **Lighting plan:** Fix time of day, sun direction and mood for every area before assets are made, so that separately made parts agree.
- **Viewing transform** (show LUT, a lookup table that converts color for display): Fix the final picture treatment as one shared, nondestructive transform, and make and review everything through it. Skip detail that does not survive it.

### Character Design

- **Model sheet:** Approve one sheet with head, body, costumes and variations, state which features may never change ("on-model") and which may, and attach it to every request.
- **Size comparison sheet:** Show all characters side by side at each story point. Every shot, asset and camera uses it.
- **Design from an individual:** Base a design on one specific real individual and list the peculiarities to keep. An average of its kind looks generic.
- **Function before form:** List what a character or product must do before fixing its shape, and test the hardest action with a rough walk or trial use before approving the look. When the two conflict, change the shape or materials, not the action.
- **Movement style:** Write one line per character, base it on a single source, such as one performer or one real animal, and check that a gray, faceless version is recognizable by motion alone.
- **Range of motion:** List the most extreme poses, states or shapes a model must reach before building its controls, then test the controls against the list.
- **Maquette:** Make quick physical or digital models of several options, compare them from all sides, approve one and keep it as the reference.

### Story

- **Table read:** Read the whole script aloud from start to end before anything is made. Mark the lines that drag or confuse.
- **Story loop:** Give story its own cheap cycle of drawing, pitching aloud with voices and sounds, judging and redoing. Only sequences that work enter production.
- **Animatic** (story reel): Assemble the whole work at real length from drawings, stand-in voices and temporary sound. Watch it whole, repair it and watch it again, several times.
- **Existing art as storyboard:** If panels, sketches or mock-ups already settle framing and staging, number them as the shot plan and match them.
- **Beat board:** Paint only the six to ten key moments of an unclear sequence. Approve look and flow, then fill in between.
- **Genre conventions:** List the beats the audience expects from this type of scene or feature, plan one moment for each and mark the centerpiece.
- **Motivated shot:** Give every shot, screen or encounter one reason: what it adds that the last did not. Delete any without a distinct answer.
- **Exposition in action:** List the facts the audience must learn and the time available. Place each fact inside the action and remove stretches that teach nothing new.
- **Tactical logic:** Before staging an action scene, write a table of each side's position, resources, options and reasons. Flag any moment when someone ignores an obvious move.
- **State reset:** When lasting consequences would make scope grow, invent one believable rule that resets the state, show it a few times, and let the rest reset quietly.
- **Selling the effect:** For each effect or feature write "this must sell that ...", what will make it believable and what would expose it. Design the scene around that.
- **Opening investment:** Plan the largest polish budget for the first moments that establish the premise. An audience convinced early accepts weaker work later.

### Breakdown

- **Script breakdown:** Go through the script, storyboard or design document and list every element with its quantity, source, method and cost. Compare the total with the budget and redesign what is unaffordable before building; a hard limit can become a deliberate style.
- **Research backlog:** List unsolved problems apart from routine work, each with its own early research time and risk estimate, and tackle them first.
- **Difficulty tiers:** Count work in comparable units and grade each for difficulty, with reasons. Write one repeatable recipe for the easy tier and plan the hardest items one by one.
- **Bottom-up estimate:** Break each item into named tasks and price each with its assumed method; question any simple result with a high estimate. Time one real item, multiply by the count, divide by parallel workers and compare the result with the deadline before promising a date, budget or team size.
- **Competitive bidding:** Send the same package to several suppliers, compare their bids line by line, then settle the scope.
- **Scope limits:** Set countable limits, such as numbers of shots, characters and environments, and trim the design until it fits.
- **Set pieces:** Name the one or two moments that people will remember, fund them first and cap the rest.
- **Asset grading** (hero, midground, background): Label every asset with its closest view and longest time on screen. Give each grade its own method, detail level and budget, and approve it at that distance.
- **Performance demand:** Rate each planned character by how much human feeling its face must show. Choose toys, animals, masks or robots when the budget is small.
- **Contingency:** Reserve time and money according to how often each technique has needed redoing. One public film fund [requires a 10 percent contingency in the budget](https://www.bfi.org.uk/get-funding-support/create-films-tv-or-new-formats-storytelling/discovery-impact-feature-funding/applying-bfi-national-lottery-discovery-feature-funding).
- **Fixed date, variable scope:** Mark every date hard or soft, tie the work to one public date and cut scope to meet it. Agree capacity up front, but choose which pieces receive it after the rough version exists.
- **Long-lead items:** List what takes longest to obtain or make, and warn its owners before the work is scheduled. Meanwhile, settle other questions with a cheap stand-in of the same dimensions and connections.
- **Work package split:** Give a self-contained, hard part to a specialist with their own lead and brief. Cut where [little crosses the boundary](problem-solving.md#decomposition).
- **Delivery target:** Put the audience's real devices, resolution and frame rate at the top of the brief, and refuse work that nobody's equipment can show. If the work ships in several forms, name the lead version, tune for it first and treat the others as adaptations.
- **Target age rating:** Decide the rating before building, and design a milder version of each violent moment that still makes sense. Later cuts can break the action and its logic.

### Method Selection

- **Method assignment:** Ask each craft how it would achieve the result, at what cost and with what weak point; compare the answers in a [trade study](problem-solving.md#solution-design). Give each item one method by a stated rule, such as its size on screen, and name the owner.
- **Method hierarchy:** Set a fallback order, from existing or captured, through simple, to fully custom. Give each item the first that holds, and record why when moving down.
- **Library fit:** Existing asset libraries rarely match a unique style. Budget every background item as new work, or choose a style to which library assets can be converted.
- **Practical-digital split:** Agree in writing which parts are practical (physically made and filmed) and which are digital, under one shared design, so that each is built to receive the other.
- **Fully generated scenes:** List what a real camera would have captured for free, such as air, haze, terrain and light. Budget for each item or cut it.
- **Design for manufacturability:** Have builders and operators say how a design will be made and run before it is approved. After the prototype works, redesign it for real production: merge parts, remove manual steps and make the known fault impossible.
- **Design for later change:** Name the hardest thing an asset or system must do later, such as break, scale or be translated, and build its structure for that from the start.
- **Build to camera:** Fix the camera views or player routes first, then build the cheapest asset that survives them, with a more detailed version for close views. Build fully only what people touch or see up close, and plan cheaper replacements beyond it.
- **Purpose-built variants:** When one version cannot serve every state or distance, plan several from one shared design. Let each asset's hard limit, such as memory or studio space, set its own scale, provided the versions never stand side by side.
- **Stage around the difficulty:** Find the placement, angle, light or setting that makes the hard thing easy. Show it briefly, small, partly hidden or in motion. Show a huge event in one wide view followed by short human close-ups, and put the detail there.
- **Authoring location:** Decide for each asset type whether it is authored inside the engine or imported; the other copy is never edited. See [Asset Interchange](production-pipelines.md#asset-interchange).
- **Final pixel:** Decide early whether the engine or tool output is the finished picture or receives a finishing pass. This sets what must be exported and where every fix happens.
- **Deferred difficulty** ("fix it in post"): When a plan pushes a hard part to a later stage, ask what that stage would have to create from nothing. Then solve, simplify or drop it now.
- **Manual fallback:** List the cases that an automated or live method cannot handle, budget a manual route for them, and choose a setup that leaves that route open.
- **Takeover** (digital takeover): List every place where one method, form or take [changes to another](https://www.fxguide.com/fxfeatured/the-bourne-legacy/), what will hide the join, and the pose, position and light to record on both sides.
- **Source requirements:** Write down the final result's speed, light, angle and surroundings before making source material. Reject inputs that contradict them.
- **Motion capture scope:** Before booking, state the number of performers, whether fingers and faces are included, and which props are tracked.
- **Location choice:** Before fixing a location, engine or platform, check it against the features and equipment the work needs, because it decides which ideas remain possible. Price the real place with the smallest possible team before paying for a replica.
- **Controlled environment:** Sort work by the expensive condition each part really needs. Spend scarce access to the real place on the few moments that establish credibility and plan the rest for a controlled space.

### Prototypes

Methods that hold at any stage, such as the proof of concept, walking skeleton and throwaway prototype, are under [Prototyping](problem-solving.md#prototyping). The tests below belong to Pre-Production.

- **Beautiful corner** (beauty corner): Finish a small area, [enough to fill one screen](https://mycours.es/gamedesign2021/milestone-demo-vertical-slice/), with final art, moving parts and sound in the engine. It is an [art test with few dependencies](https://www.ryantreadwell.com/post/beautiful-corners), so it can run beside a rough gameplay prototype, before the vertical slice joins the two. Record the hours for each asset. It proves the look, not fun, speed or the cost of a whole level. See [Beautiful Corner](game-development.md#beautiful-corner).
- **Vertical slice** (look test, proof-of-concept short): Take one representative piece through the whole method to final quality. Use it to prove look, feel and feasibility, to win approval and as the quality bar. The bar varies: one sample schedule for games asks only for [features that generally work, with representative art](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/), so write yours down. One veteran designer [rejects the slice](https://grumpygamer.com/vertical_slice/) because games grow in layers, not in finished strips.
- **Blockout** (graybox): Settle size, layout, connections and camera moves in simple shapes, or by taping the plan out on a floor. Approve it before detail begins, and keep its measurements when art arrives. A blockout [cannot test an idea that depends on art or dialogue](https://book.leveldesignbook.com/process/blockout); use a small finished sample instead. See [Environment Blockout to Final](production-pipelines.md#environment-blockout-to-final).
- **Virtual art department:** Build a rough real-time version of the world and make layout, camera and lighting decisions inside it.
- **Layout reference:** When words cannot describe a scene's arrangement, fix who stands where with a plain silhouette, and give the style in a separate reference.
- **Previs** (previsualization): Make a rough moving version to settle camera, timing and coordination. State which parts are fixed and which should still improve.
- **Techvis** (technical visualization): Work out a true-scale plan, usually from the previs, with exact positions, distances, angles and timings. Keep it apart from any mood preview.
- **Mock-up:** Build a throwaway version at real size, seen through the real camera or screen. List which guesses about scale, position and view it proved wrong.
- **Animation test:** Make a short, isolated motion test of a new character or risky movement. Approve look, personality and motion before building around it.
- **Camera test:** Test materials and assets under the final light, camera, angle and device before approving them. Looking right in the workshop proves little.
- **Working sample:** Bring a small sample of the hardest material or interaction to the decision meeting, not a sketch or description.
- **Rework rate:** Track how much finished work is thrown away. If the share is high, settle direction with sketches, gray boxes or stills first.

### Reference

- **Site survey:** Photograph, scan and measure the real people, places and objects before building, covering every path, height, direction and condition that later stages will need. Check the list before leaving.
- **Technical scout:** Walk the real place, or the whole path the product will travel, with the people who will make and run it. Settle practical limits before the design is fixed.
- **Reference library:** Gather one structured collection covering subjects, angles, times of day and usage rights.
- **Reference standard:** Give each asset one agreed real or approved source, so that review asks "does it match?" and does not debate taste.

### Production Readiness

- **Foundation phase:** Build the pipeline, prove it with a [walking skeleton](problem-solving.md#prototyping), and take one item through every stage before ordering quantities or variations. Make the first full export early, because it exposes problems that single tools hide.
- **Performance budget:** Choose the weakest device you will support and its frame rate, then set limits for frame time, memory and download size. Measure every build against them: one engine maker reports [the largest gains when profiling starts early](https://unity.com/how-to/best-practices-for-profiling-game-performance), and another engine's manual calls [design the most important time to consider speed](https://docs.godotengine.org/en/stable/tutorials/performance/general_optimization.html). Leave fine tuning to [Finishing](#finishing). See [Performance Budget](game-development.md#performance-budget).
- **Save compatibility:** Before anyone outside the team keeps a save, give saves a version number and content permanent identifiers, and convert one old save as a trial. One console maker requires that [saves keep working after updates, and that loading an updated save with the original disc version loses nothing for good](https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/console-certification-requirements-and-tests?view=gdk-2610).
- **Add-on content:** If expansions are possible, settle now how the game detects a missing package, and test with one tiny dummy package; see [Content Over Time](modular-design.md#content-over-time). The same console maker requires that a save made with add-on content [loads without it or explains why not, and that no optional package depends on another](https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/console-certification-requirements-and-tests?view=gdk-2610).
- **Pilot run:** Put the first few items through the full process, measure the real time for each, and list what will differ at full size, such as time, heat, volume or memory. Change the method before the rest starts.
- **Rehearsal:** Work out the action in a cheap, controlled space, and list what depends on real speed, scale or terrain for retesting there. For something that must run in one go, add a walkthrough, a full technical rehearsal that looks only for faults, and a fixed number of attempts.
- **Golden sample** (benchmark asset, key shot): Finish one sample to final quality before volume production, give it to every maker, and compare every later piece with it side by side.
- **Asset manifest:** Give every item, part, variant and version a name under one scheme, with its status, so that any piece can be found, checked and remade.
- **Version pinning:** Freeze tool, plug-in and model versions for the length of the project. Upgrade only on a copy, with a tested way back.
- **Interdepartmental plan:** For each shot or feature, plan each beat, what every department supplies, and one line on camera, light, action and timing. Freeze it before several departments or agents work in parallel.
- **Continuity chart:** Chart each character's clothing, injuries, dirt, items, fatigue and mood by story time, because scenes are made out of order. Check every separately made piece against it.
- **Front-loading:** Move costly work ahead of the slow or unrepeatable step, such as training performers or building reference data and tests. The slower the feedback, the more must be decided beforehand.
- **Spares:** Budget several attempts for any step that destroys its subject, with identical starting copies and a reset prepared before the first run.
- **Insurance assets:** Build the two or three indispensable elements to close-up quality early, to rescue pieces that fail later.

### Rights Clearance

- **Chain of title:** Show [unbroken ownership of every underlying right](https://www.bfi.org.uk/get-funding-support/create-films-tv-or-new-formats-storytelling/discovery-impact-feature-funding/applying-bfi-national-lottery-discovery-feature-funding), from the original author to you. Expect a financier or distributor to ask for it.
- **Assignment or license:** Hold a signed document from the maker of every outside asset, however small or informal, and keep one rights record. An assignment transfers ownership; a license only permits use, so note its [media, territory and term](https://www.amyemitchell.com/wp-content/uploads/ELI2015-Chapter8-Article.pdf).
- **Layered rights:** For scanned, photographed or generated assets, list each layer separately (capture, subject, design, brand, place) and who holds it.
- **License check:** For each generative tool or model, check separately the license of its code, the license of its trained weights and the terms for the output you will sell. The right to sell can depend on the plan in force when the asset was made: at one music generator, [a later subscription does not cover earlier songs by default](https://help.suno.com/en/articles/2425729).
- **Likeness consent:** Obtain and record a person's direct consent before making a synthetic version of their face or voice. Without it, the work stops.
- **Licensor guidelines:** Agree a document with the property's owner on what is allowed, forbidden and encouraged, and make it part of everyone's brief.

## Production

**Purpose:** make the real thing, in volume, to the standard proved in pre-production. In film and television this is the [period of principal photography](https://vfs.edu/news/film-production-stages); in games, [the creation of the product and its assets](https://learn.unity.com/tutorial/the-real-time-production-cycle); in software, [construction, integration and verification](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model).

- **Do:** capture, model, animate, write and code; integrate early; review daily; control scope; back up and log everything that cannot be recreated.
- **Deliver:** picture and production sound with camera and continuity records (film); approved assets, then finished shots (animation, visual effects); a [feature-complete build](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) (games); [increments that stay deployable](https://martinfowler.com/bliki/ContinuousDelivery.html) (software).
- **Gate:** **wrap** in film and television, **alpha** in games, **feature complete** in software. Pass when every part due from this stage exists or has been cut by decision, nothing unrepeatable is missing, and the parts have been seen working together. Wrap closes the main shoot and [does not mean the film is finished](https://vfs.edu/news/film-production-stages).

### Sequence of Work

- **Maker calibration:** Let each person or agent finish one item alone against the [golden sample](#production-readiness), compare the results, and only then split up the rest.
- **Preview approval:** Do trial and error in a fast, cheap preview. Allow no long render, simulation, build, print or paid generation until composition, motion and timing are signed off. Judge form and movement on plain, untextured models, because finish does not repair a wrong foundation.
- **Rough assembly:** Build the whole thing plainly, view it assembled, then choose which elements deserve expensive treatment.
- **Omit:** Prove with rough versions in context that a scene or feature stays in. Mark dropped work as omitted, keep its number and archive it for reuse.
- **Learning curve:** Schedule the most important pieces late, after people and tools have improved on ordinary ones, then revisit the earliest work.
- **Approved layout:** Hand the next team an approved rough version that fixes framing, position and timing, and state which of these it must keep.
- **Negative space:** Where the content of an area is undecided, compose the shot, level or screen around it as deliberate emptiness. Fill it after seeing the whole sequence.

### Capture

- **Dailies** (rushes): Review the latest raw output every day against one stated pass condition. Leave the setup untouched until the review shows whether a redo is needed.
- **Slap comp** (a quick, [rough composite](https://vpglossary.com/vesglossary/slop-comp-slap-comp/)): Before clearing a set or ending any step that is costly to repeat, join the captured parts roughly and prove they fit.
- **Safety take:** While the setup stands or the event lasts, also record [what a simpler, proven method would need](https://www.fxguide.com/fxfeatured/spectre-acular-special-effects/). Keep it until the ambitious version is approved.
- **Redundancy:** For a step that cannot be repeated, run a simple independent recording. Before a long unattended run, list the shared resources that could fail together and spread the load over independent supplies.
- **Clean plate** (the shot without its subject): Record one from the same camera position, plus a version with a stand-in and a wide spare. Ask the next stage what else it needs, such as extra angles or safe versions of dangerous action.
- **Coverage:** At the stage that cannot be repeated, capture more angles and longer takes than the minimum, so that timing and selection can still change at a cheaper stage.
- **On-set data capture:** Before leaving a location, complete a checklist of measurements, scans, lighting, camera settings and state. Attach when, where and which settings to every file at the moment of capture.
- **Plate matching:** List the exposure, color, time of day and weather of the existing material, and confirm each before recording anything that must join it.
- **Live preview:** Show even a rough version of the final result on the set or in the engine, so that it is judged during the work and not months later.
- **Capture for the next step:** Arrange the input so that the hardest later step becomes trivial. Fill the frame, use a plain background, and keep lighting neutral if the look will be decided later.
- **Domain gap** (the difference between training data and real use): Capture reference and training data on the real set, in every light and angle the final work needs, while those conditions exist.
- **Scratch track:** Use a well-acted temporary voice or stand-in, labeled as scratch, so that timing and reactions are built against something real.
- **Capture for reuse:** Record expensive or short-lived sources once, at the highest quality, so that later work needs no return trip.

### Asset Control

- **Turntable review:** Before an asset enters a scene, review it beside its reference, rotating under fixed neutral light with close-ups, so that all assets are judged under equal conditions. See [Look Development](production-pipelines.md#look-development).
- **Publishing:** Keep work private or limited to one scene until it is proven. Then release it by a deliberate, checked step as the version everyone uses.
- **Input preparation:** Plan preparation as its own task with its own check, such as closed meshes, correct scale and named parts, before simulation or processing.
- **Selection ratio** (like a film's [shooting ratio](https://www.fxguide.com/fxfeatured/actually-using-sora/)): Treat selection as the main labor of generated work. Write rejection rules, filter automatically, choose by eye, and budget by attempts per accepted result.
- **Provenance record:** For each generated asset, record the file, tool and version, plan, date, prompts, saved terms, inputs and your rights to them, human changes, any real person shown or heard, and whether it is a placeholder. Note whose work it draws on and whether it competes with them, and prefer your own sketches, footage and models as the source. The record feeds the [rights check](#rights-clearance) and does not replace it; an unknown right counts as none. For a small game, a commit note with the saved terms can do.

### Supervision

- **Descoping:** When quality or time falls short, cut the number of units and keep the standard. Name the one result that must exist and drop what does not serve it.
- **Sequence leads:** Divide a large build into sections with a lead for each, reporting to one supervisor who owns no section. Assign one reviewer per discipline across all teams, vendors and agents, so that the same element behaves alike whoever made it.
- **Shot casting:** Assign each item to the maker whose strengths suit it, or give whole sections to one maker with shared references and a final consistency pass.

## Finishing

**Purpose:** turn complete but rough work into something fit to ship. Film calls this [post-production](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400); an engine maker uses the same word for games, meaning the [quality assurance, bug fixing and polish](https://learn.unity.com/tutorial/the-real-time-production-cycle) that come before release.

- **Do:** cut and lock; integrate; fix defects; tune performance against its [budget](#production-readiness); localize; make the work accessible; master; submit for certification and quality control.
- **Deliver:** a locked cut, then an approved master and its versions (film, television, animation); a certified [release candidate](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) (games); a release candidate with release notes (software); [finals by the contracted deadline](https://api.pageplace.de/preview/DT0400.9781040448106_A63309857/preview-9781040448106_A63309857.pdf) (visual effects).
- **Gate:** **acceptance** by someone other than the maker: broadcaster or distributor quality control, platform certification, or the release owner. Pass when no known defect breaches the agreed limit, every contracted item is present, and the approved build or master is the exact file that will ship.

### Edit

- **Rough cut:** Assemble a complete early cut or build with clearly marked placeholders, so that pacing is judged on the whole and downstream teams can start in parallel. Hand them clean originals, so that no placeholder passes for source material.
- **Test screening** (playtest in games): Show complete but unfinished versions to outsiders several times and log each reaction with its time. Treat a complaint as a symptom with several possible causes, not an order to cut. If the rough version does not hold attention, polish will not save it.
- **Postvis** (postvisualization): Place rough stand-ins in the real footage or build, approve feeling, timing and placement, and use that version as the brief for final effects. See [Visual Effects Editorial](production-pipelines.md#visual-effects-editorial).
- **Consolidation:** Once the whole can be judged in sequence, merge scenes, levels or features that do the same job. Do not polish all of them.
- **Pickups:** Fill gaps with a few extra shots [after the main shoot](https://www.fxguide.com/fxfeatured/michael_bay_and_the_edit_of_transformers/) before considering a reshoot of whole scenes. Test each gap with a cheap stand-in first.
- **Shortest readable length:** Make versions a few frames shorter each time and pick the shortest that still reads. Try playing a weak moment faster before spending more on it.
- **Strongest first:** Open on the most genuine or polished material. Keep weaker or generated pieces few and short, between strong ones.
- **Picture lock:** [Approve the order and duration of the shots](https://vfs.edu/news/film-production-stages) before final effects, sound and polish begin. If a later step changes a locked part, review the finished work that depends on it.

### Assembly

- **Turnover package:** Hand over the approved cut, source files, references, notes and acceptance criteria together, dated.
- **Conform:** Rebuild the approved edit from full-quality sources and compare it item by item with the approved version, so that no placeholder ships.
- **Item reconciliation:** Keep one tracked list of every item that needs another stage, compare it with the final build or master, and block release until each is marked received and finished.
- **Automated dialogue replacement** (ADR): After picture lock, record dialogue again line by line against the picture, matching lip movement, distance and room sound.
- **Integration pass:** Judge light, shadow, color, edges, texture and timing in context, with a checklist of its own, after the parts are finished.
- **Compositing time:** Plan time after the first render or working build, and receive output in separate layers so that parts can be balanced without redoing the whole.
- **Generated footage as raw plate:** Plan a finishing stage in which people correct generated output, layer in exact elements and match it to the rest.
- **Controlled imperfection:** Computer-made results often look too clean. Near the end, add a limited pass of small errors in timing, surface and placement.
- **Gain and gamma check:** After the last color or exposure change, push the [viewer's gain and gamma](https://learn.foundry.com/nuke/17.1/content/getting_started/using_interface/using_viewer_controls.html) to extremes and view every added element, so that hidden mismatches show.

### Stabilization

- **Feature freeze:** Admit only fixes from the start of the last test period. Games draw the line at [feature lock, then content lock](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/); after content lock one studio allows only [critical fixes or key surgical improvements](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/).
- **Release candidate:** Build a version that will ship unless a blocking defect is found, and test that exact build. Any change makes a new candidate, which is tested again.
- **Release blocker:** Agree which defect severities block release, using [defect triage](problem-solving.md#evaluation), and publish the rest as known issues.
- **External testing:** Widen the audience in steps: [internal, closed, then open tests](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en). A UK government service goes from [private to public beta](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) once the team is confident it can run at scale.

### Localization

- **Internationalization:** [Design the product so that it can be localized](https://www.w3.org/International/questions/qa-i18n): separate text from code and allow for other scripts, formats and lengths. Do this in Pre-Production, because retrofitting costs far more.
- **Pseudolocalization:** [Test with altered placeholder text before any translation exists](https://learn.microsoft.com/en-us/globalization/methodology/pseudolocalization), to find clipped layouts and text left in the code. The same page suggests 40% more length for English source text. Short labels grow more: IBM figures quoted by the W3C give, for European languages, [an average of two to three times the English length for up to 10 characters](https://www.w3.org/International/articles/article-text-size.en.html).
- **String freeze:** Lock the source text [so that translators work on words that no longer change](https://handbook.gnome.org/release-planning/freezes.html). For film and television the equivalent is the locked cut, because dubbing and subtitles follow its timing.
- **Music and effects track** (M&E): Keep dialogue apart from music and effects, and keep a textless picture, so that a new language needs no new effects mix or grade.
- **Localization review:** Have native speakers check the translation in the running product or finished picture, not in a spreadsheet. Include store pages, trailers and support text.

### Mastering

- **Delivery specification:** Obtain it in Pre-Production and test a sample early. It sets picture format, frame rate, sound layout, captions and file wrapper.
- **Quality control:** Run automated checks and a full viewing by eye. One UK broadcaster [rejects a program that fails and returns it for repair](https://assets-corporate.channel4.com/_flysystem/s3/documents/2023-03/ProgrammeDeliverySpecificationFile_DPP-Channel4_v5.2.pdf); its checks include a test for photosensitive epilepsy.
- **Loudness:** The European Broadcasting Union recommends [a program loudness of −23.0 LUFS](https://tech.ebu.ch/docs/r/r128.pdf) for broadcast. Confirm the target in each buyer's specification, because platforms differ.
- **Cinema master:** Cinemas receive a Digital Cinema Package. A complete original version can be paired with [a version file that adds only what differs](https://cinepedia.com/terminology/), such as subtitles. An encrypted package also needs a [key delivery message for each player](https://cinepedia.com/terminology/).
- **Versioned master:** The Interoperable Master Format stores a title as components, so that [a new language or edit adds only the changed parts](https://www.imfug.com/explainer/imf-explainer-en/).
- **Accessible versions:** Deliver captions and audio description with the master, not after it. One public film fund makes [subtitles and audio description a condition of funding](https://www.bfi.org.uk/get-funding-support/create-films-tv-or-new-formats-storytelling/discovery-impact-feature-funding/applying-bfi-national-lottery-discovery-feature-funding). Test web content against [WCAG 2.2](https://www.w3.org/TR/WCAG22/); a companion note [explains how to apply it to other software](https://www.w3.org/TR/wcag2ict-22/).

### Certification

- **Platform certification:** Console makers test a build against their own requirements before sale. Read the requirements in Pre-Production, run them as an internal checklist, and reserve time for a failed submission. One platform marks the faults that [must be fixed before the next submission](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-disc-and-digital-certification).
- **Gold** (release to manufacturing): Approve the exact version to be copied. For discs, one platform requires [a separate approval after certification](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-rtm).
- **Age rating:** Submit the most extreme content as well as typical play. For boxed games, one ratings board asks for [a video of both and disclosure of relevant locked content](https://www.esrb.org/ratings/ratings-process/). New markets can need [further ratings](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-post-release-lifecycle).

## Release

**Purpose:** put the work in front of its audience at a chosen time, with the means to limit harm if it fails.

- **Do:** confirm readiness; check rights; market; publish; widen exposure in steps; watch closely; correct.
- **Deliver:** the published version; release notes or press kit; store pages and trailers; a complete rights record; an on-call schedule; a rollback plan.
- **Gate:** **launch approval**, then **general availability** in software, meaning [production ready and supported](https://cloud.google.com/maps-platform/terms/launch-stages/), or the release date in the other fields. Launch approval passes when the checklist is complete, the rollback has been rehearsed and someone is on duty. The stage ends when full exposure is reached and early support shows the product is stable.

### Launch Readiness

- **Launch checklist** (preflight): Run a short written checklist before every launch or costly, irreversible run. Turn each forgotten step into a new line or, better, an automatic block. Keep only questions whose importance is proved, [ideally by a real past failure](https://sre.google/sre-book/reliable-product-launches/).
- **Production readiness review:** Have the people who will run the service [review its reliability needs](https://sre.google/sre-book/evolving-sre-engagement-model/) before accepting it. Cover [capacity, failure of each dependency, monitoring, backup, security and rollout plan](https://sre.google/sre-book/launch-checklist/).
- **Load test:** Test at the expected peak plus a margin. Prepare to limit traffic or switch off costly features (graceful degradation), because launch day demand is a guess.
- **Bulk content check:** Before publishing content produced in bulk, run an automatic check, have a person review a sample, and define a plain default for failures.
- **Launch timing:** Avoid dates when the people who can fix it are away or a larger event takes the audience. List the [hard deadlines and external events](https://sre.google/sre-book/launch-checklist/).
- **Release notes:** State what changed, what is known to be broken and what users must do.

### Legal Readiness

- **Clearance check:** Before release, confirm that every item in the rights record is signed and covers each medium, territory and date of the planned release. Clearing belongs in [Pre-Production](#rights-clearance).
- **Claim fallback:** List all third-party material and prepare a version that works without it, plus a second outlet, in case a platform blocks the original.
- **Errors and omissions insurance:** This covers claims such as infringement. Ask early whether the buyer requires it; [one public film fund does](https://www.bfi.org.uk/get-funding-support/create-films-tv-or-new-formats-storytelling/discovery-impact-feature-funding/applying-bfi-national-lottery-discovery-feature-funding).
- **Purchase wording:** If buyers receive a revocable license and not ownership, say so at the point of sale. A California law [signed in 2024](https://www.gov.ca.gov/2024/09/24/governor-newsom-signs-consumer-protection-bills-targeting-medical-debt-overdraft-fees-and-unfair-subscription-practices/) restricts words such as "buy" for [digital goods that are only licensed](https://sjud.senate.ca.gov/system/files/2024-06/ab-2426-irwin-sjud-analysis.pdf), with exceptions; check the current law in each market.

### AI-Generated Content

Here the term means content [created with a trained model](https://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia), not by an algorithm without training data. Rules differ and change, so answer these questions from the official page before you generate the first asset, because a store may refuse it, and again at every submission. This is not legal advice.

| Who asks | Question to answer | Official page |
| --- | --- | --- |
| Steam | What generated content reaches players, and what stops illegal content if the game generates content while it runs? | [Content survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) |
| itch.io | Does the project contain material made by generative AI, as the site defines it? | [Quality guidelines](https://itch.io/docs/creators/quality-guidelines) |
| Poki | Can you show, on request, which tools you used and how, with prompts and iterations? | [Content and player safety](https://developers.poki.com/guide/content-player-safety) |
| Playdate Catalog | Is generated art, sound or text accepted, and how is AI-assisted code flagged? | [AI disclosure](https://help.play.date/catalog-developer/ai-disclosure/) |
| Google Play, Microsoft Store | Does the product itself generate content while it runs, and which duties follow? | [Google](https://support.google.com/googleplay/android-developer/answer/14094294?hl=en), [Microsoft, 11.16](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) |
| European Union | Could an image, sound or video falsely pass as authentic, and does an AI system talk to players or generate content for them? | [Transparency rules](https://digital-strategy.ec.europa.eu/en/factpages/quick-facts-transparency-rules-ai-systems) |
| South Korea | Do you provide AI to players in the game, or only use it as a tool? | [Ministry summary of its guidelines](https://www.msit.go.kr/eng/bbs/view.do?sCode=eng&mId=4&bbsSeqNo=42&nttSeqNo=1215) |
| US Copyright Office | Which parts did a person create, and which generated parts must an application exclude? | [Registration guidance](https://www.copyright.gov/ai/ai_policy_guidance.pdf) |

- **Authorship in the United States:** the Copyright Office concluded in 2025 that, with the technology then available, [prompts alone do not give enough human control](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf). Human expression that remains visible, creative selection or arrangement, and creative changes can be protected. Keep dated drafts and edits.
- **Ownership by contract:** a tool's maker can hand over only the rights it has. One assigns its rights ["if any" and warns that other users may receive similar output](https://openai.com/policies/row-terms-of-use/).
- **Release check:** ship no placeholder and no asset without a [record](#asset-control), and include third-party notices. A filter for public code is not proof of originality: one vendor says that its agents [may still produce matches when it is set to block](https://docs.github.com/en/copilot/responsible-use/agents). Do not ask an agent to port a named project unless its license allows your use.

### Marketing Assets

- **Marketing asset list:** Plan stills, key art, clips and behind-the-scenes footage in Pre-Production, because the set, cast or early builds will not be available later. One broadcaster wants [key art and trailer eight weeks before broadcast](https://www.bellmedia.ca/lede/wp-content/uploads/2025/10/OP-Unit-Publicity-Marketing-Requirements-ENG.pdf).
- **Trailer:** Show the real product early and make it understandable without sound. One PC storefront warns that a trailer may have [less than 10 seconds](https://partner.steamgames.com/doc/store/trailer) to make an impression.
- **Store page:** Publish it early to gather interest. The same storefront requires [at least two weeks as "coming soon"](https://partner.steamgames.com/doc/store/releasing) and recommends submitting the page for review [at least seven business days before it should go live](https://partner.steamgames.com/doc/store/review_process).
- **Press kit:** Put synopsis, credits, approved images, clips and contact details in one place, and state any embargo date.
- **Truth in advertising:** Show only what the shipped version does. Label concept images and unfinished footage.

### Rollout

- **Deployment and release:** Separate installing a version from [turning a feature on for users](https://martinfowler.com/articles/feature-toggles.html). A feature flag lets you switch it off without a new installation. Remove the flag when the rollout is complete.
- **Canary release:** Give the change to a small part of the traffic and [compare it with an unchanged control](https://sre.google/workbook/canarying-releases/). Set the measures and stop limits first.
- **Staged rollout:** Widen in steps and hold at each for long enough to see faults. One mobile store sends automatic updates to [1, 2, 5, 10, 20, 50 and 100 percent of users over seven days](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases). Another offers staged rollout [only for updates, not for a first publication](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en).
- **Soft launch:** Release a game or app in [a few markets first](https://unity.com/glossary/soft-launch) and measure retention, stability and revenue. Decide in advance what would delay the wide launch.
- **Paid early access:** Sell a playable unfinished version only if it is [worth its price today](https://partner.steamgames.com/doc/store/earlyaccess) and you could finish it without the income.
- **Release window:** Films and series are often sold window by window, such as cinema, home video, pay television, streaming and free television. Law can fix the timing. France sets [four months from cinema release to home video](https://lienhardt.com/wp-content/uploads/2025/04/Arrete-du-13-fevrier-2025-accord-portant-chronologie-des-medias-du-6-fevrier-2025.pdf) as its general rule, with a shorter period in some cases.
- **Day-one patch:** Work found after the master is approved can ship as an update on release day. Plan its certification, and keep the version on the disc playable.

### Rollback

- **Rollback plan:** Write the trigger, the person who decides, the steps and the time needed. Rehearse it. [Verify that every version can go backward as well as forward](https://aws.amazon.com/builders-library/ensuring-rollback-safety-during-deployments/).
- **Two-phase change:** When data formats change, first deploy a version that [reads both formats, then one that writes the new one](https://aws.amazon.com/builders-library/ensuring-rollback-safety-during-deployments/).
- **Limits of a halt:** Stopping a mobile rollout [leaves the new version on devices that already have it](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en). Those users need a fix or a flag.
- **Work that cannot be recalled:** Discs, broadcasts and cinema copies cannot be rolled back. Put more checking before release, and prepare the corrected file, the notice and the replacement route.

## Operation

**Purpose:** keep the released product available, safe, useful and earning for as long as people use it. Systems engineering splits this into [utilization and support, which can end at different times](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model).

- **Do:** monitor; support; handle incidents; patch; add content; sell into new windows and territories; learn.
- **Deliver:** patches and updates; content seasons; versions for new markets; service and sales reports; incident records; a project postmortem.
- **Gate:** the **retirement decision**, taken at a regular review and not by neglect. A UK government service retires when [users no longer need it, or too few do for it to be cost effective](https://www.gov.uk/service-manual/agile-delivery/how-the-live-phase-works). Other triggers are an expiring right, an unsupported platform, or a security risk that costs more to fix than the product earns. A television series faces the same decision as renewal or cancellation.

### Monitoring

- **Service level objective:** Set [a target for a measured level of service](https://sre.google/sre-book/service-level-objectives/), chosen from what users notice.
- **Golden signals:** If you can measure only four things, measure [latency, traffic, errors and saturation](https://sre.google/sre-book/monitoring-distributed-systems/). Alert a person only for a problem that needs action now.
- **Error budget** (the amount of failure the target allows): Agree what happens when it is used up. One published policy [halts all changes except urgent and security fixes](https://sre.google/workbook/error-budget-policy/) until the service is back within its target.
- **Product measures:** Track use, completion, retention, refunds and reviews beside technical health. For film and television, track audience and income for each window and territory against forecast.

### Support

- **Early life support** (hypercare): Keep the project team on call [between deployment and full acceptance into operation](https://www.bu.edu/tech/files/2018/10/ITIL%C2%AE-glossary-and-abbreviations.pdf). Set the end condition in advance.
- **Support tiers:** Route simple questions to self-service and [front-line staff](https://www.bu.edu/tech/files/2018/10/ITIL%C2%AE-glossary-and-abbreviations.pdf#page=34), and only product faults to makers. Give each request one owner.
- **Known error record:** Publish each [diagnosed fault with its workaround](https://www.bu.edu/tech/files/2018/10/ITIL%C2%AE-glossary-and-abbreviations.pdf), so that support answers once.
- **Support period:** Decide it early and state the end date at the time of sale. In the European Union this becomes a duty for most connected hardware and software from [11 December 2027](https://digital-strategy.ec.europa.eu/en/policies/cra-summary), with at least [five years of vulnerability handling](https://publications.europa.eu/resource/celex/32024R2847), or the expected time of use if shorter.
- **Grandfathering:** When a price, rule or interface changes, state whether existing users keep the old terms, which ones, and until what date.

### Incidents

- **Incident command:** Give one person the [overall picture and the power to assign roles](https://sre.google/sre-book/managing-incidents/); give operations and communication to others. Restore service first and find the cause later.
- **Status communication:** Tell users what is affected, what to do meanwhile and when the next message will come. Send it on time even without news.
- **Incident postmortem:** Record [impact, causes, actions taken and follow-up](https://sre.google/sre-book/postmortem-culture/) without blaming anyone. Give each follow-up an owner and a date.

### Maintenance

- **Maintenance types:** Budget separately for [corrective, preventive, adaptive, additive, perfective and emergency](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf) work. Adaptive work, such as a new operating system, arrives even when nothing is broken.
- **Hotfix:** Change as little as possible, test the fault and its neighbors, and [merge the fix back](https://nvie.com/posts/a-successful-git-branching-model/) into the main version so that it does not return.
- **Patch certification:** On consoles, updates may need testing again. One platform [shortens this for games that first passed with no open faults](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-post-release-lifecycle), but not for updates that add major functions, such as multiplayer.
- **Save and data compatibility:** Test every update against data created by old versions, using real files kept from each release. Decide the format in [Pre-Production](#production-readiness). Keep a backup before converting anything.
- **Recovery measures:** Track [change fail rate and failed deployment recovery time](https://dora.dev/guides/dora-metrics-four-keys/). Together they show whether updates are safe to make often.

### Live Operations

- **Content cadence:** Plan [seasons and events](https://heroiclabs.com/blog/what-is-a-live-service-game/) on a calendar the team can sustain. Hold finished content in reserve before announcing a rhythm.
- **Add-on content** (downloadable content): Run each large addition through [the same milestones as the original game](https://ebrary.net/130581/computer_science/release), at its own size, from concept to release. Structure the game for additions during development, because [adding this later is difficult](https://ebrary.net/130581/computer_science/release). Test the base game alone, with each package and with all of them.
- **Base game and expansion:** Keep both on one version of the code, with the expansion as content that can be switched off. One studio that planned two branches found [moving fixes between them painful](https://www.factorio.com/blog/post/fff-367) and changed course.
- **Economy tuning:** Change prices, rewards and difficulty in small steps against a stated measure, and [monitor the effect](https://docs.unity.com/en-us/remote-config) of each.
- **Promotion calendar:** Book discounts early. One console store needs [pricing plans at least three weeks ahead](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-post-release-lifecycle).
- **Community feedback:** Collect it in one place, reply with decisions, and separate frequent complaints from loud ones.

### Continued Distribution

- **New versions:** Prepare dubbed, subtitled, edited and higher-resolution versions from the master, and check quality for each one.
- **Territory expansion:** Before entering a new market, confirm rights, rating, language and support there.
- **Recommission:** For a returning series, decide from audience, cost and creative life left, and early enough to keep the team. One UK broadcaster may [put a series out to tender again](https://www.bbc.co.uk/commissioning/how-we-commission) for value for money or audience benefit.
- **Port or remaster:** Treat it as a new project with its own greenlight. Check first that source files, tools and rights still exist.
- **Sequel:** Treat it as a new project that starts at Concept, not as a late stage of the old one. The earlier game may already [settle its concept and gameplay](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010500), so list what is kept and prototype only what is new. A studio's concept work on its next game often [overlaps with the polish phase of the current one](https://gdkeys.com/game-development-process/).

### Lessons

- **Project postmortem:** Soon after release, while people remember, record what went well, what went badly and why. Name causes, not culprits.
- **Unit cost:** Work out the cost per finished unit, such as per minute or asset, so that projects of different size can be compared and future ones estimated.
- **Breakdown reel or case study:** With the client's permission, publish a short account: the layers in order, the problem each solved, the choices made and what was rejected.
- **Benefits review:** Some months later, compare results with the claims made at the greenlight, and correct the next estimate.

## Retirement

**Purpose:** withdraw the product without harming the people who depend on it, and keep what has lasting value. Space systems engineering calls this stage [closeout](https://www.nasa.gov/reference/3-0-nasa-program-project-life-cycle/): decommission, archive data and record lessons.

- **Do:** decide and announce; stop sales; migrate users; meet refunds and data duties; shut down; archive; return or destroy what is not yours.
- **Deliver:** a dated notice; a migration guide or final version; a verified archive; proof of data deletion where required; a closed rights record.
- **Gate:** **closeout**. Pass when no user, payment, contract or credential still depends on the product, the archive has been restored once as a test, and someone is named as its keeper.

### Deprecation

- **Advisory or compulsory:** An [advisory deprecation has no deadline; a compulsory one does](https://abseil.io/resources/swe-book/html/ch15.html). Use the first only to discourage new use. The second needs an owner, staff to help users move, and a date.
- **Replacement first:** Announce once a working alternative exists. If there is none, say so plainly.
- **Notice period:** Fix it in policy before you need it. One maps platform gives [at least 12 months](https://cloud.google.com/maps-platform/terms/launch-stages/); one software vendor gives [the same when it offers no successor](https://learn.microsoft.com/en-us/lifecycle/policies/modern). One PC storefront asks for [at least 90 days](https://partner.steamgames.com/doc/store/retire_app) for a free-to-play game.
- **Machine-readable notice:** For a web interface, send the [Deprecation](https://www.rfc-editor.org/rfc/rfc9745.html) and [Sunset](https://www.rfc-editor.org/rfc/rfc8594.html) headers as well as writing to users.
- **Brownout:** Before the end date, switch the old system off for [short periods of increasing length](https://abseil.io/resources/swe-book/html/ch15.html). This finds dependents nobody listed.
- **Security-only phase:** Some vendors [stop features but continue security updates](https://learn.microsoft.com/en-us/lifecycle/policies/fixed) for a further period. Say exactly what is still fixed.

### Shutdown

- **Shutdown order:** Stop new sales and in-product purchases first, let people use what they bought, then close services. Include [other shops that sell keys](https://partner.steamgames.com/doc/store/retire_app).
- **User notice:** Tell people [what is changing, why, what to do and what happens to their data](https://www.gov.uk/service-manual/agile-delivery/retiring-your-service). Reach those who do not use the digital channel as well.
- **End-of-life plan:** Decide in design whether the product works without your servers. Options are an offline mode, a final patch or a server release. For games, the European Commission says that it cannot propose a legal duty at this stage and is [encouraging an industry code of conduct](https://citizens-initiative.europa.eu/stop-destroying-videogames-commissions-reply-european-citizens-initiative_en) instead.
- **Data disposition:** Offer export, then transfer or erase. European Union law forbids keeping personal data in identifiable form longer than its purpose requires, and people may demand erasure, with exceptions ([Articles 5 and 17](https://publications.europa.eu/resource/celex/32016R0679)). Sanitize storage by [a recognized method: clear, purge or destroy](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf).
- **Redirects:** Keep old addresses working and pointing somewhere useful. UK government services do so for [up to a year after retirement](https://www.gov.uk/service-manual/agile-delivery/retiring-your-service).
- **Final teardown:** Revoke credentials, cancel paid services, close accounts and release names only when [nobody could misuse them](https://learn.microsoft.com/en-us/azure/security/fundamentals/subdomain-takeover).

### Rights Expiry

- **Expiry calendar:** Enter every license end date in one calendar with an alert early enough to renew, replace or withdraw. Common terms for a music license are [one, five or ten years, or in perpetuity](https://www.amyemitchell.com/wp-content/uploads/ELI2015-Chapter8-Article.pdf).
- **Renew, replace or withdraw:** Compare the renewal fee with expected income. Replacing a song or brand means a new version, a new check and sometimes a new certification.
- **Reversion:** Contracts can return rights to their original owner. An option agreement may set [a reversion five to seven years after exercise](https://www.lw.com/en/people/admin/upload/SiteAttachments/Option%20and%20shopping%20agreements%20for%20film%20and%20TV%20%28w-034-2532%29.pdf) if filming has not started.
- **Statutory termination:** In the United States, authors can end many grants made since 1978 during a five-year period that [generally begins 35 years after the grant, on two to ten years' notice](https://www.law.cornell.edu/uscode/text/17/203). [Works made for hire are excluded](https://www.copyright.gov/recordation/termination.html), and an existing adaptation may continue under its original terms. Take legal advice before making a new version of old work.
- **Delisting:** Removal from sale is not removal from owners. On one storefront [people who own a retired game can still download it](https://partner.steamgames.com/doc/store/retire_app). Find out what each platform does before promising anything.

### Archive

- **Archive scope:** Keep the shipped master, the source files and the documents that explain them. Decide in Pre-Production what will be kept and who pays: a 2007 film industry study put the yearly cost of keeping a digital master at [11 times that of film](https://academydigitalpreservationforum.org/content/uploads/2024/12/The-Digital-Dilemma-Strategic-Issues-in-Archiving-and-Accessing-Digital-Motion-Picture-Materials.pdf).
- **Morgue file:** Keep sketches, rejected options and references by project in one searchable place, so that later projects can study and reuse them.
- **Raw data retention:** Keep raw inputs, prompts and settings beside the finished work, so that it can be rebuilt when a better method arrives.
- **Reproducible environment:** Archive the exact versions of tools, plug-ins and dependencies, so that the project can be reopened, repaired or reissued years later.
- **Independent copies:** Store [several copies in different places on different technology](https://www.dpconline.org/handbook/organisational-activities/storage). Backup alone is not preservation.
- **Fixity:** Record a checksum for each file, [check it regularly and replace a damaged copy from a good one](https://www.dpconline.org/handbook/technical-solutions-and-tools/fixity-and-checksums).
- **Migration:** Move files to current media and formats [every few years](https://academydigitalpreservationforum.org/content/uploads/2024/12/The-Digital-Dilemma-Strategic-Issues-in-Archiving-and-Accessing-Digital-Motion-Picture-Materials.pdf), and test that they open.
- **Deposit:** Some funders require it. One asks for [a distribution master, an unencrypted cinema package and checksums](https://www.bfi.org.uk/get-funding-support/create-films-tv-or-new-formats-storytelling/discovery-impact-feature-funding/applying-bfi-national-lottery-discovery-feature-funding) for its national archive.
- **Vendor obligations:** Clients may order a visual effects company to [delete everything, or approve what it keeps for a showreel](https://opus.lib.uts.edu.au/bitstream/10453/148877/2/02Whole.pdf). Get written clearance before keeping, showing or deleting anything.

### Reuse

- **Asset reuse:** Move approved assets into the [asset library](problem-solving.md#continuous-improvement) with their rights, scale, format and last known use. Unlabeled assets are rebuilt.
- **Tool reuse:** Let one project pay for the tools, then start the next at once on the same tools, before the knowledge fades, and spend its time on creative choices.
- **Feedback to Concept:** Send lessons, reusable parts and unmet needs back to Concept. A successor product starts there with its own greenlight.

## Gates Across Fields

A **gate** asks whether to continue. A **lock** freezes one thing so that others can build on it. A **milestone** marks a date or a state. A **handover** passes work to another team. One event can be several of these. Milestone names have no standard definitions, so write the criteria into the contract.

| Name | Field | Kind | What must be true | Ends |
| --- | --- | --- | --- | --- |
| Greenlight | Film, animation, games | Gate | The project is approved; for a film, usually because [finance is found](https://www.gov.uk/hmrc-internal-manuals/film-production-company-manual/fpc50030) | Concept |
| Commission, series order | Television | Gate | The broadcaster agrees to buy. One aims to decide [within 20 weeks of submission](https://www.bbc.co.uk/commissioning/how-we-commission) | Concept |
| Award | Visual effects | Gate | A contract records [the final bid, turnover dates and finals deadline](https://api.pageplace.de/preview/DT0400.9781040448106_A63309857/preview-9781040448106_A63309857.pdf) | Concept |
| First playable | Games | Milestone | The [core gameplay loop](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) can be tried | Within Pre-Production |
| Vertical slice | Games | Milestone | Features and content of [one level work together with representative art](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | Within Pre-Production |
| Production greenlight | Games | Gate | Design, budget and schedule are approved, and [the entire team starts](https://www.sloperama.com/advice/lesson10.html) | Pre-Production |
| Alpha assessment | UK government services | Gate | The team [has tested its riskiest assumptions](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works) and can justify building | Pre-Production |
| Animatic approval | Animation | Lock, often soft | Story and timing are settled; the edit is [not necessarily locked](https://studio.blender.org/tools/pipeline-overview/pre-production/editorial) | Pre-Production |
| Wrap | Film, television | Milestone | The [main scheduled shoot](https://vfs.edu/news/film-production-stages) has ended | Production |
| Alpha, feature lock | Games | Lock | Two families, so state which. Feature complete: [all features work, apart from bugs](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/), and [some assets may be placeholders](https://www.sec.gov/Archives/edgar/data/1309053/000121390009001999/f10k2009ex10xii_redmile.htm). Feature and content complete: [nothing is missing or a placeholder](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm), apart from items awaiting a licensor; [one studio](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/) also expects all content by then | Production |
| Content lock | Games | Lock | [All content is in and playable from start to finish](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) without major blockers; later changes need an exception. That sample schedule labels it "Content Lock (Beta)" and lists a separate beta three months later; one studio puts it [close to release](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/) | Within Finishing |
| Beta | Games | Milestone | [All content is at shippable quality and all features are fully playable](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/). One contract also wants [tuning to be final](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm); another leaves [minor balancing open](https://www.sec.gov/Archives/edgar/data/1309053/000121390009001999/f10k2009ex10xii_redmile.htm). State which applies | Within Finishing |
| Feature freeze | Software | Lock | No new features; fixes only | Production |
| String freeze | Software, games | Lock | [Source text changes only by exception](https://handbook.gnome.org/release-planning/freezes.html) | Within Finishing |
| Picture lock | Film, television, animation | Lock | [Shot order and duration are approved](https://vfs.edu/news/film-production-stages) | Within Finishing |
| Turnover | Film, visual effects | Handover | A locked sequence and its materials are sent; [vendor work can start](https://help.autodesk.com/cloudhelp/ENU/SG-Tutorials/files/SG_Tutorials_tu_tracking_statuses_html.html) | Within Production or Finishing |
| Final | Visual effects | Gate, per shot | [The director has approved the version](https://help.autodesk.com/cloudhelp/ENU/SG-Tutorials/files/SG_Tutorials_tu_tracking_statuses_html.html) | Finishing, for that shot |
| Quality control acceptance | Television, film | Gate | The master [passes the technical specification](https://assets-corporate.channel4.com/_flysystem/s3/documents/2023-03/ProgrammeDeliverySpecificationFile_DPP-Channel4_v5.2.pdf) | Finishing |
| Release candidate | Games, software | Milestone | [No submission blockers remain](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | Within Finishing |
| Certification | Console games, some apps | Gate | The platform holder [approves the build](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-disc-and-digital-certification) | Finishing |
| Gold | Games | Gate | The platform holder [grants final approval](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm); a contract may also require [acceptance by a licensor](https://www.sec.gov/Archives/edgar/data/1309053/000121390006000476/f8k051006ex1012_redmile.htm) | Finishing |
| Launch review | Software | Gate | [The launch checklist is satisfied](https://sre.google/sre-book/reliable-product-launches/) | Within Release |
| General availability | Software | Milestone | [Production ready and supported](https://cloud.google.com/maps-platform/terms/launch-stages/) | Release |
| Renewal | Television, live games | Gate | Audience and cost justify another season | Loops to Pre-Production |
| End of support | Software | Milestone | [Support and servicing are no longer available](https://learn.microsoft.com/en-us/lifecycle/definitions) | Operation |
| Closeout | All | Gate | Nothing depends on it, and [data and lessons are archived](https://www.nasa.gov/reference/3-0-nasa-program-project-life-cycle/) | Retirement |

## Stage Order

Stages name the dominant work, not a strict sequence. UK tax guidance says that film phases [do not always follow one another](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400) and that games have [no standard format for development](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010500).

### Overlap

- **Concurrent stages:** Editing begins [while filming continues](https://vfs.edu/news/film-production-stages), animation edits from the first storyboard, and marketing shoots its stills on set. Plan a handover for each overlap.
- **Rolling lock:** On a large project, [lock and turn over one sequence at a time](https://api.pageplace.de/preview/DT0400.9781040448106_A63309857/preview-9781040448106_A63309857.pdf) while the rest is still being shot. Start only the work least likely to be cut, because [dropped shots are still paid for](https://workflow.deganz.co.nz/relationships/vfx/).
- **Episodic work:** Each episode has its own cycle, so a series is in several stages at once. Track the stage by episode, not by series.
- **Continuous delivery:** Software that is [releasable at any time](https://martinfowler.com/bliki/ContinuousDelivery.html) passes through Production, Finishing and Release for every small change. Concept and Retirement still apply to each feature.

### Going Back

Go back when evidence breaks the decision that an earlier gate made. Return to the stage that made it, and no further. The table gives typical cases as working advice, not as a standard.

| Evidence | Return to | First action |
| --- | --- | --- |
| Nobody in the audience test understands or wants it | Concept | Stop spending; test the premise again |
| Measured cost per item times count exceeds the budget | Pre-Production | Change the method or cut items |
| The slice looks right but cannot be repeated | Pre-Production | Fix the pipeline; make a second sample |
| A story gap appears in the edit | Production | Try a new cut, then a pickup, then a reshoot |
| A locked item must change | The step after the lock | List and recheck all work that used it |
| Certification or quality control fails | Finishing | [Fix](https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-disc-and-digital-certification), retest the whole candidate, resubmit |
| The canary is worse than the control | Finishing | [Roll back first](https://sre.google/workbook/canarying-releases/), then diagnose |
| Users need something the design cannot give | Concept | Open a new version as its own project |

- **Cost of change:** The later the return, the more finished work is thrown away, which is why gates come before the expensive steps.
- **Kill decision:** Judge by the cost to finish and the value of the result, not by what has been spent (sunk cost). A stopped project still gets a retrospective and an archive.

## False Friends

A false friend is a word that looks familiar but means something else in another language; here, in another field.

| Word | Film, television, animation, visual effects | Games | Software |
| --- | --- | --- | --- |
| Alpha | The image channel that [stores opacity](https://alvyray.com/Memos/CG/Microsoft/7_alpha.pdf) | Late milestone: [substantially all features work together](https://www.sec.gov/Archives/edgar/data/1309053/000121390006000476/f8k051006ex1012_redmile.htm), quality is not final; some contracts also want [all content in](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm) | UK government: [early prototypes](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works). Elsewhere: an early, unstable version |
| Archive | Master material under long-term care, or the institution that keeps it | The released build and its source | Often only compressed or inactive files |
| Beta | Not a standard stage | [All features and final-quality assets are in](https://www.sec.gov/Archives/edgar/data/1309053/000121390006000476/f8k051006ex1012_redmile.htm); faults are being fixed. In stores: a public test, whatever the state of the build | UK government: [building the real service](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works). Elsewhere: a test version for outside users |
| Breakdown | A list of what a script needs, or a reel showing how an effect was made | A list of work by feature or asset | A plan divided into tasks |
| Deprecated | Not used | Not used | [No longer developed](https://learn.microsoft.com/en-us/lifecycle/definitions) at one vendor; [scheduled for shutdown](https://cloud.google.com/products) at another |
| Development | [Speculative work before the greenlight](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400) | The whole making of the game | [Building the product](https://sebokwiki.org/wiki/Generic_Life_Cycle_Model), or programming in general |
| Early access | Not a standard stage | [An unfinished game on sale](https://partner.steamgames.com/doc/store/earlyaccess). Elsewhere: paid play some days before release | [An invitation-only test](https://cloud.google.com/products) |
| Final | [One approved shot](https://help.autodesk.com/cloudhelp/ENU/SG-Tutorials/files/SG_Tutorials_tu_tracking_statuses_html.html), not the whole film | The version for release | The version after the release candidate |
| Launch | The start of a marketing campaign or a channel | Release day | Release day, or in one company [any new code that visibly changes the product](https://sre.google/sre-book/reliable-product-launches/) |
| Live | Broadcast as it happens | [Content and events after launch](https://heroiclabs.com/blog/what-is-a-live-service-game/) | [The supported phase after public beta](https://www.gov.uk/service-manual/agile-delivery/how-the-live-phase-works), or simply in use |
| Lock | [The edit is approved](https://vfs.edu/news/film-production-stages); also a fixed camera | [No new features or content](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | Control over who may change a file or record |
| Master | [The finished version from which all copies are made](https://www.imfug.com/explainer/imf-explainer-en/) | [Gold master](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/): the version approved for copying | An older name for the main branch of code |
| Offline | [Editing with small copies of the footage](https://workflow.deganz.co.nz/glossary/); "online" is the final picture assembly | Playing without a connection | Not connected, or not running |
| Pilot | [A single episode made to sell and test a series](https://www.vulture.com/2013/11/tv-pilots-endangered-species.html) | Rare; "prototype" is usual | A trial with a few users |
| Pipeline | The departments and tools that shots pass through | The route of assets into the engine | Automated steps from code to deployment |
| Post-production | [Editing, sound and effects before release](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010400) | [Testing and polish before release](https://learn.unity.com/tutorial/the-real-time-production-cycle), or [work after it](https://www.albany.edu/cehc/communications/how-are-video-games-made) | Not used |
| Postmortem | [A review of finished work](https://www.fxguide.com/fxfeatured/nim-labs-studio-management/), mainly in visual effects | [A review of the whole project](https://arxiv.org/pdf/2009.02445.pdf) | [A record of one incident](https://sre.google/sre-book/postmortem-culture/) |
| Production | [The shoot, or the entire project](https://vfs.edu/news/film-production-stages) | [The stage in which the game is built](https://learn.unity.com/tutorial/the-real-time-production-cycle) | The environment that real users use |
| Publish | [Save an approved version](https://caveacademy.com/wiki/production/production-statuses/) for the next department | Fund, market and sell the game | Make a package or page available |
| Release | The public opening, by window and territory | The day the game goes on sale | A version, or [turning a feature on](https://martinfowler.com/articles/feature-toggles.html), as distinct from deploying it |
| Turnover | [Handing cut material to a vendor](https://api.pageplace.de/preview/DT0400.9781040448106_A63309857/preview-9781040448106_A63309857.pdf) | Rare; "handoff" is usual | Staff leaving, or revenue |

Before a project that crosses fields begins, agree on a one-page glossary of the words above. Use the stage numbers in the [crosswalk](#stage-crosswalk) when a name is in doubt.
