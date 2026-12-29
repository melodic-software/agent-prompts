# Game Development

How a game gets built, from the whole product down to one change. This guide says what each build is for, how work runs at each of eight scales, and how a result travels between them. Stage gates, release and retirement belong to [Product Lifecycle](product-lifecycle.md); the ordered steps of making an asset or place to [Production Pipelines](production-pipelines.md); boundaries, reuse, configuration and extension to [Modular Design](modular-design.md); general methods to [Problem Solving](problem-solving.md); agent sessions to [Working with AI](working-with-ai.md).

Linked statements come from the linked page. Statements without a link are recommendations or conclusions drawn from those pages. Most evidence is studios describing their own projects, so treat dates and durations as examples, not targets. The ladder of eight scales is a synthesis: no source read describes it whole.

## Contents

- [Two Views](#two-views)
- [Builds](#builds)
- [Test Maps](#test-maps)
- [Scales](#scales)
- [Moving Work Between Scales](#moving-work-between-scales)
- [One Feature at Every Scale](#one-feature-at-every-scale)
- [Cutting Scope](#cutting-scope)
- [Briefing Agents](#briefing-agents)

## Two Views

Every piece of work has two positions. Name both before you start.

| View | Question | Answers |
| --- | --- | --- |
| **Build** | What does the whole game prove now? | Prototype, vertical slice, alpha, beta and the others under [Builds](#builds) |
| **Scale** | How large is the piece I am working on? | Product, core loop, system, area, feature, content item, task, change |

- **They are independent.** Alpha still consists of single changes, and a prototype may test a whole system. The build sets the quality bar and what may still change; the scale sets the owner, the document and the proof.
- **Builds are not a queue.** Test maps stay in use, slices are samples, and alpha is a state of the whole game. UK tax guidance says that game development has [no standard format and does not always follow a strict sequence](https://www.gov.uk/hmrc-internal-manuals/creative-industries-expenditure-credit-manual/crec010500).

## Builds

The tables give the typical order. For a state, "Done when" is the condition for claiming its name. "Afterward" says whether the build is kept or discarded.

### Before Full Production

| Build | Question | Contains | Leaves out | Kind | Usual place | Done when | Afterward |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Paper prototype** | Do the rules hold? | Rules played by hand, for example with [index cards](https://gdkeys.com/game-development-process/) | Feel, timing, looks | Experiment | Concept | The rule question is answered, or needs real-time play | Keep rules and notes, discard pieces |
| **Prototype** | Does this risky idea work? | [Placeholder assets](https://mycours.es/gamedesign2021/prototyping/) and only what the question needs | Final art, menus, clean code, volume | Experiment | Concept and pre-production; again for each new risk | The question is answered and the decision recorded | [Decide beforehand](#prototype-versus-first-playable) |
| **Test map** | What are the limits, assets and systems? | One kind of thing by itself, labeled | Story, pacing, final layout | Standing tool | First controller to last patch | Never; healthy while current and passing | Kept |
| **Blockout** (graybox) | Does this space play well? | [A playable rough draft in simple shapes](https://book.leveldesignbook.com/process/blockout) | Final art, so it [cannot judge a game carried by art or dialogue](https://book.leveldesignbook.com/process/blockout) | Experiment for each area | Pre-production and production | Outside players finish it without explanation | Keep layout, replace shapes |
| **Tech demo** | Can the technology do this? | One technical claim on stated hardware | [Often, gameplay](https://partner.steamgames.com/doc/store/earlyaccess) | Experiment or publicity | Any time | The claim holds on the target device | Keep findings and tools |
| **First playable** | Is the core loop there from end to end? | [A first look at the core loop](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/), joined from the prototypes | Final art, full content, side systems | Milestone | Around the start of pre-production | An outsider completes the loop without help | Often the base; say so |
| **Beautiful corner** | Can we make it look and sound like this? | [One screen of polished art and sound](https://mycours.es/gamedesign2021/milestone-demo-vertical-slice/) in the engine | Gameplay, anything behind the camera | Sample | Pre-production | The art lead accepts it as the bar | Keep the bar and measurements; [expect to redo art](https://www.ryantreadwell.com/post/beautiful-corners) |
| **Vertical slice** | Can we make one real piece, and at what cost? | [One of each thing near shipping quality](https://ltpf.ramiismail.com/prototypes-and-vertical-slice/), made by the real process | Most content; systems the piece cannot show, listed by name | Sample and milestone | End of pre-production | Measured effort times the full count fits the budget | Keep pipeline and estimates; content may ship |

- **Slice selection:** choose a piece [just after the tutorial](https://gdkeys.com/game-development-process/), not the opening. Then build [a second, comparable piece](https://ltpf.ramiismail.com/prototypes-and-vertical-slice/) and estimate from that one, because the first also pays for inventing the process.

### The Whole Game

| Build | Question | Contains | Leaves out | Kind | Usual place | Done when | Afterward |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Whole game, rough** | Does it hang together? | Every area or every system, roughly playable | Polish, balance | State | [Contested](#four-meanings-of-horizontal-slice) | A player gets from start to end by every intended route, with stand-ins | Grows into the game |
| **Alpha** | Do all features work together? | [Every feature, working apart from bugs](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | Balance, stability; [sometimes content](#alpha-versus-beta) | State | Late production | A tester reaches every feature and the ending without developer commands | Kept; unfinished features are cut |
| **Content lock** | Is everything in? | All content; [placeholders gone](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/) at one studio | New content, except by approval | Lock | [Before beta or near release](product-lifecycle.md#gates-across-fields) | Nothing is missing, and exceptions have a named approver | Kept |
| **Beta** | Do only faults remain? | [All content at shippable quality](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | New features and content | State | Finishing | Every item has passed review at shippable quality; only fixes and agreed tuning remain | Kept |
| **Release candidate** | Can this exact build ship? | [A build with no submission blockers](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) | Any untested change | Gate | Finishing | It passes; any change makes a new candidate | Replaced or promoted |
| **Gold** | Is it approved? | The candidate that [passed every platform and publisher requirement](https://gdkeys.com/game-development-process/) | Known faults left for a patch | Gate | Finishing | The last approver accepts | Archive build, source and tools |

Freezes, submission and release methods are under [Stabilization](product-lifecycle.md#stabilization), [Certification](product-lifecycle.md#certification), [Rollout](product-lifecycle.md#rollout) and [Live Operations](product-lifecycle.md#live-operations).

### With Players

| Build | Question | Contains | Leaves out | Kind | Usual place | Done when | Afterward |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Public test** | What do real players do? | Whatever the test question needs | Anything not under test | Experiment | Any time after first playable | The question is answered | Usually withdrawn |
| **Demo** | Will people want the full game? | A small part [at the quality of the full game](https://partner.steamgames.com/doc/store/application/demos) | Most content | Product | Contested: one store generally advises [waiting until launch](https://partner.steamgames.com/doc/store/application/demos), yet its [festival](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest) needs one before | New players finish it and want more | Maintained or withdrawn |
| **Soft launch** | Do players stay and pay? | The live game for [a limited audience](https://unity.com/glossary/soft-launch) | Wide marketing | Product test | Before wide launch | Preset limits are met, or the plan changes | Players normally keep progress |
| **Patch** | Is the fault gone and nothing else broken? | Fixes, balance, small missing pieces | New systems | Cycle | Operation | Old saves load and neighbors still work | Merged into the game |
| **Add-on content** (DLC) | Is there more worth playing? | [Extra content for a base game](https://partner.steamgames.com/doc/store/application/dlc), from an item to an expansion | Changes the base game cannot live without | Product | Operation, planned earlier | It works with and without other additions | Supported |
| **Live service** | What does the game need next? | [Small, frequent content on existing systems](https://create.roblox.com/docs/production/game-design/content-updates), plus rarer large updates | New systems in small drops | Cycle | Operation | A shutdown is announced | Systems kept, seasons may retire |
| **Sequel** | What stays, and what is new? | Kept audience promise and tools; prototypes of the new parts | Assumptions nobody has retested | New project | Concept | It passes the same gates as an original | Its own product |

- **Public labels** (alpha, beta, early access) say who may play, not how complete the build is. One console maker requires [a notice before play that a beta is pre-release and may crash](https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/console-certification-requirements-and-tests?view=gdk-2610).
- **Large additions repeat the cycle.** Give an expansion its own prototype, slice, alpha and beta. Prepare its [structure](modular-design.md#extension) before release.

### Milestone Criteria

A milestone name means only what the team wrote down. A games lawyer advises [measurable, objective criteria](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) for each. Record the question, contents, exclusions, conditions that are plainly true or false, who decides, and allowed exceptions, each with an owner and a date. Two people judging alone should then agree.

### Prototype Versus First Playable

- **Prototype:** usually [a small, isolated test of one open question](https://ltpf.ramiismail.com/prototypes-and-vertical-slice/). Build a [toy first, with the core action but no goals](https://mycours.es/gamedesign2021/prototyping/), then add one mechanic at a time.
- **First playable:** [the sum of the prototypes in one build](https://gdkeys.com/game-development-process/). It tests whether the parts make a game.
- **The words overlap.** A production handbook [treats them as one build](https://ebrary.net/130579/computer_science/prototype), and a sample contract asks a prototype for [basic versions of the major planned features](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/). State whether one risk or the whole loop is tested.
- **Keep or discard is contested.** A course says that industry prototypes are [typically thrown away](https://mycours.es/gamedesign2021/prototyping/), and one adviser says [never to reuse them](https://ltpf.ramiismail.com/prototypes-and-vertical-slice/); a study of 155 postmortems advises [building on them where possible](https://thomas-zimmermann.com/publications/files/washburn-icse-2016.pdf). Decide before starting: only a kept prototype needs sound structure. See [Prototyping](problem-solving.md#prototyping).
- **Minimum viable product** is not another word for either. One handbook uses it for [the first version that can launch](https://ebrary.net/130580/computer_science/beta); a studio founder [advises against the term in games](https://gdkeys.com/game-development-process/).

### Beautiful Corner

Also called a beauty corner. It proves the look and the art process, not fun.

- **Do:** choose the smallest view that carries the style, and record the hours for each asset. Polish no further than the whole game can afford.
- **Order:** contested. It can run [beside a gameplay prototype, well before a slice](https://www.ryantreadwell.com/post/beautiful-corners), or sit [inside a grayboxed level](https://mycours.es/gamedesign2021/milestone-demo-vertical-slice/). One example plan sets [the art bar six months before the slice](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf).
- **Terms:** it is [usually not playable](https://gdkeys.com/game-development-process/), but one handbook uses the name [for the vertical slice itself](https://ebrary.net/130579/computer_science/prototype). Say which you mean.

### Vertical Slice Timing

Most sources read put the slice in pre-production, as [a test of the production process](https://ltpf.ramiismail.com/prototypes-and-vertical-slice/) before the full team is paid.

- **Calendar:** a sample contract places it [six months into a 26-month schedule](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) counted from the prototype. A 36-month example plan places it [at the halfway point, when pre-production ends](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf), so the two can be the same date.
- **Later slice:** a piece finished during production shows team and publisher what "finished" means. At one studio it [overlapped the second pass over the levels](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html). It comes too late to show whether the game is affordable.
- **Quality bar:** it varies from [representative art](https://deviantlegal.com/guide/game-developers-guide-publishing-agreements/milestone-schedules-advance-payments/) to [no placeholders at all](https://gdkeys.com/game-development-process/). Write yours.
- **Dissent:** one veteran calls the slice [wasteful, because games are built up in layers](https://grumpygamer.com/vertical_slice/).
- **Recommendation:** make the slice before the team grows; treat a later one as a reference, not a gate.

### Four Meanings of Horizontal Slice

| Meaning | What is wide | Use |
| --- | --- | --- |
| Whole game, all areas | Every area is roughly playable and connected | Finds missing links, order problems and rough play time. An example plan has [a playable full campaign before content is complete](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf) |
| Whole game, all systems | [The entire loop and all core systems, in an extremely rough state](https://gdkeys.com/game-development-process/) | Replaces the vertical slice for games that live on many interacting systems, such as card games |
| Whole pipeline | [One feature, taken from idea to integrated result](https://vfs.edu/news/game-development-pipeline-from-first-idea-to-launch-and-beyond) | Tests the production route |
| One technical layer | [Only the interface, or only the database](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) | A warning in backlog planning: one layer alone gives a player nothing |

Avoid the bare term. Say "whole game, rough", "end-to-end pipeline test" or the name of the layer. In a whole game, rough, check that every kind of player can reach every area, that visits out of order leave quests and dialogue sensible, that hard areas give warning, and how long a full run takes.

### Alpha Versus Beta

**Alpha** has two families:

- **Feature complete:** every feature works, while [content may be incomplete or placeholder](https://gdkeys.com/game-development-process/). Most sources read use this one. One contract also accepts [a small percentage of placeholder assets](https://www.sec.gov/Archives/edgar/data/1309053/000121390009001999/f10k2009ex10xii_redmile.htm).
- **Feature and content complete:** [all content is present but not final](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/). A 2015 contract allows [no placeholders](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm), except items awaiting a licensor.

**Beta** means content complete almost everywhere. The dispute is tuning: one contract wants it [finished](https://www.sec.gov/Archives/edgar/data/1515115/000114420415025962/v408761_ex10-1.htm), another leaves [minor balancing open](https://www.sec.gov/Archives/edgar/data/1309053/000121390009001999/f10k2009ex10xii_redmile.htm).

- **Do:** write separate conditions for features, start-to-end play ([the test one large studio names for alpha](https://www.massive.se/blog/games-technology/project-management-in-game-development/)), content, speed and tuning. Never write "alpha" alone in a contract or brief.
- **Order:** finish features before content, because [features bring the surprises](https://gdkeys.com/game-development-process/). Do not finish content in beta: one founder plans six months of polish and [expects to lose two](https://gdkeys.com/game-development-process/).

### Performance Budget

A performance budget limits frame time, memory and loading time on the weakest supported device. Set it in pre-production, check it in every build, and settle by prototype whatever decides speed, such as crowd size and world streaming.

- **Measure early:** one engine maker reports [the largest gains when profiling starts early](https://unity.com/how-to/best-practices-for-profiling-game-performance). Another says that performance matters most [at the design stage](https://docs.godotengine.org/en/stable/tutorials/performance/general_optimization.html), and warns only against premature small optimizations. Profile a build [on the target device](https://unity.com/how-to/best-practices-for-profiling-game-performance), not only in the editor. Fix at once whatever makes a build too slow to judge.
- **Tune late:** fine tuning waits until the content holds still, but preparation does not. One studio set its level performance volumes in the second of its passes, [as soon as the layout was trusted](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html); another locks performance [near shipping](https://www.supergiantgames.com/blog/from-alpha-to-content-lock/). Artists [share this work](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html).
- **Done when:** a long session, including the heaviest scene, holds the target on the weakest device.

## Test Maps

A test map is a small level for the makers that shows one kind of thing by itself. Names vary; [gym, zoo and museum](https://rystorm.com/blog/gyms-zoos-museums-your-documentation-should-be-in-game) are one practitioner's recommended set.

### Map Types

| Map | Shows | Contents | Automatic run | Typical mistake |
| --- | --- | --- | --- | --- |
| **Gym** | Movement of the player character | [A case for each interaction with the environment, measured, colored and labeled](https://rystorm.com/blog/gyms-zoos-museums-your-documentation-should-be-in-game): jump, climb, slope, crouch, cover | [A character runs through overnight](https://rystorm.com/blog/gyms-zoos-museums-your-documentation-should-be-in-game); report where it sticks | Changing the controller without a new run |
| **Zoo** | Assets side by side | Models, effects, animations, sounds, with a scale figure and several lights | [Compare a nightly picture with yesterday's](https://rystorm.com/blog/gyms-zoos-museums-your-documentation-should-be-in-game) | Building it by hand, so that it falls behind |
| **Museum** | How a system behaves | [Working examples with right and wrong uses](https://rystorm.com/blog/gyms-zoos-museums-your-documentation-should-be-in-game); one engine maker ships [a level for each topic](https://dev.epicgames.com/documentation/en-us/unreal-engine/content-examples-sample-project-for-unreal-engine) | Load it; report errors | Showing only the cases that work |
| **Feature test room** | One play system, such as combat, stealth or dialogue | One, several and boss-level opponents; all tools in reach; a switch that stops enemy behavior; locks and traps of each difficulty; dialogue with several speakers or interrupted by a fight | Fixed scenarios with a pass or fail result | Relying on commands that only programmers know |

- **Naming conflict:** a level design textbook calls the gym a [metrics zoo](https://book.leveldesignbook.com/process/blockout/metrics).
- **Two kinds of number:** [player metrics are measured facts, building metrics are chosen guidelines](https://book.leveldesignbook.com/process/blockout/metrics). Jump height is the first; usual corridor width is the second. Label both.

### Upkeep

- Give each map one job, one owner and a menu or teleport to each station. Generate zoos by script.
- Update the map in the same change as the feature, and build it from the assets and values that ship. A copied value goes stale.
- Keep the maps for the life of the game, and out of the release build unless you publish them on purpose.

### Automatic Runs

- **Cost:** at one studio a test in a real level took [about 20 seconds, against a tenth of a second or less for a unit test](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf). Level tests made up 5% of its total, and [70% checked single objects](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf) without a level.
- **Timing:** the same studio kept [a prototype branch without automated tests](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf) for ideas still in search of fun. Automate once behavior is settled.
- **Contested:** in a 2014 study, developers hesitated to use such tests because [changing designs make them obsolete](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/murphyhill-icse-2014.pdf). The strong reports, from [one studio](https://www.riotgames.com/en/news/automated-testing-league-legends) and [another](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf), concern online games updated for years. For a short single-player game, start with the gym run and one test of the main path.
- **Limit:** a pass alone does not show that the feature works in the game, or that its [code is independent](modular-design.md#proving-a-boundary).

### Definition of Done for a Feature

A **definition of done** is [the agreed quality state of finished work](https://scrumguides.org/scrum-guide.html). Recommended minimum for a feature:

- [ ] It is integrated and playable by the whole team in the current build.
- [ ] A test map shows it, with every rule and known failure reachable within seconds.
- [ ] Commands reach each state and a view shows internal values; the release build has neither.
- [ ] Once behavior is settled, an automatic check fails when the feature is deliberately broken, or the brief names the person who checks it instead.
- [ ] It works beside its neighbors in a real area, inside the performance budget.
- [ ] Old saves still load, once saves exist outside the team.
- [ ] Someone other than the maker has judged it against the brief.

**Levels of done** say how far to go: [evaluable, integrated, shippable, polished](https://www.mountaingoatsoftware.com/agile/multiple-levels-of-done). Choose the level that the next decision needs. The same source advises most teams to [keep a single definition](https://www.mountaingoatsoftware.com/agile/multiple-levels-of-done) and names games as an exception.

## Scales

| Scale | Unit | Settles | Owner | Rough span (illustrative) |
| --- | --- | --- | --- | --- |
| [Product](#product) | The game | What it is, whether to make it | Project leads | Years |
| [Core loop](#core-loop) | A repeated player activity | Why people keep playing | Design lead | Weeks to prove |
| [System](#system) | Rules that serve several features | How parts behave together | System or discipline lead | Months, in steps |
| [Area](#area) | A level, mission or place | Where and in what order things happen | Level designer | Several short passes |
| [Feature](#feature) | Something a player can notice | What the player can do | Feature team lead | One or more sprints |
| [Content item](#content-item) | An asset, encounter, line or kit piece | What it looks, sounds and plays like | Its maker | Days to months |
| [Task](#task) | One person's work | Who does what next | The person doing it | Hours to days |
| [Change](#change) | One edit and its result | Whether it is better than before | The maker | Minutes to a day |

### Product

- **Loop:** build the next whole-game proof, compare it with the pillars, then continue, change or stop.
- **Document:** a [vision, a few pillars, and the systems under each](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf); then a **macro design**, a table of areas, places, mechanics and story. One studio's was [70 rows](https://www.gamedeveloper.com/game-platforms/dice-2010-naughty-dog-s-lemarchand-on-why-the-studio-has-no-producers). Write the detail for each row [just before building it](https://www.gamedeveloper.com/game-platforms/dice-2010-naughty-dog-s-lemarchand-on-why-the-studio-has-no-producers). Another studio's design document ran to [more than 200 pages, yet was vague day to day](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-).
- **Proof:** every system has a parent pillar and every pillar a system. The current [build](#builds) meets its written criteria.
- **Mistakes:** features without a pillar; new promises during production; a document treated as proof of fun.

### Core Loop

- **Loop:** state the experience you want, describe the behavior that would cause it, change one rule or value, and play again. This is the [mechanics, dynamics, aesthetics (MDA)](https://users.cs.northwestern.edu/~hunicke/MDA.pdf) method.
- **Document:** a diagram of [action, rules, feedback and updated understanding](https://lostgarden.com/2012/04/30/loops-and-arcs/) at three time scales: moment, encounter, session. Mark each part as a loop, which repeats, or an arc, which is used once.
- **Proof:** new players from the target audience start another round without being asked.
- **Mistakes:** rewards hiding a dull action; fun that rests on arcs alone; judging feel on paper.

### System

- **Loop:** change a rule or value, run it in its test map, then in the whole game beside its neighbors.
- **Document:** a one-page brief with purpose, rules, inputs, outputs and what it must not know, plus a table of values with owners and ranges.
- **Proof:** two different places use it without a code change. One studio required that anything needing engineering serve [more than one spot in the game](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-). Every [positive feedback loop](https://users.cs.northwestern.edu/~hunicke/MDA.pdf), in which leaders gain more lead, has a limit or an intended end.
- **Mistakes:** testing alone and never together; tuning toward tidy numbers; shipping a capability without examples. That studio's new effect went [almost unused for two months](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-) because its purpose was unclear.

### Area

- **Loop:** plan, block out, watch people play, revise, then raise quality one pass at a time.
- **Document:** a short pitch, a sketch of routes, then the playable blockout. Give each pass [one aim and a list of what not to do yet](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html), such as no lighting during layout.
- **Proof:** the aim of the pass is met in play. At content complete, everything missing is known, owned and scheduled.
- **Mistakes:** art before the layout holds; judging by flying through the editor; finishing area 1 before area 8 exists.
- **Breadth-first passes** take all areas through one pass before any starts the next, which gives [fresh eyes and time for feedback](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html). That studio's game had more than two hundred locations; another [scheduled levels as successive milestones](https://www.gamedeveloper.com/game-platforms/dice-2010-naughty-dog-s-lemarchand-on-why-the-studio-has-no-producers). Recommended default: breadth first until every area is playable.
- **Step order** is in [Environment Blockout to Final](production-pipelines.md#environment-blockout-to-final).

### Feature

- **Loop:** build the simplest playable version, judge it, then add [one variation at a time](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/), and quality last.
- **Document:** a brief with the player's purpose, limits, dependencies, budget and acceptance test. Sign-off by every contributing team is contested: one large studio [requires it](https://www.massive.se/blog/games-technology/project-management-in-game-development/), another reported [no formal sign-off](https://www.gamedeveloper.com/game-platforms/dice-2010-naughty-dog-s-lemarchand-on-why-the-studio-has-no-producers) and that people were sometimes left out.
- **Proof:** the chosen level of done, reached in the whole game.
- **Mistakes:** one technical layer at a time; hidden dependencies, since [even a door touches most disciplines](https://lizengland.com/blog/the-door-problem/); calling it done because the code exists.

### Content Item

- **Loop:** rough version in the game, review in place, refine, review again.
- **Document:** a request with exact quantity, size, sounds, attach points, viewing distance and budget class.
- **Proof:** accepted in the game at real distance and speed, not in the authoring tool. The first of its kind becomes the sample for the rest.
- **Mistakes:** variants before one piece is finished; equal polish everywhere. One adviser's rule of thumb is [75% good enough, 20% good, 5% great](https://ltpf.ramiismail.com/75-20-5/).
- **Step order:** see [3D Asset Production](production-pipelines.md#3d-asset-production) and, for parts that snap together, [Modular Environment Kit](production-pipelines.md#modular-environment-kit).

### Task

- **Loop:** take one, finish it, have it verified, take the next.
- **Document:** a card with [parent feature, summary, owner, discipline, priority and estimate](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf), written from general to specific: "[HOOK] Aim - show whether the target is in range".
- **Proof:** a test or a second person confirms it.
- **Mistakes:** no parent feature; an estimate that hides several tasks; making a "definition of ready" a gate, which [the Scrum Guide does not require](https://www.scrum.org/resources/blog/ready-or-not-demystifying-definition-ready-scrum).
- **Usual size:** [a day or less](https://scrumguides.org/scrum-guide.html) in Scrum, [hours to a couple of days](https://dora.dev/capabilities/working-in-small-batches/) in delivery research, [below 3 to 5 days](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf) at one game studio.

### Change

- **Loop:** edit, build, test, judge; keep or revert.
- **Document:** one line that says what changed and why, with its test.
- **Proof:** it does [one thing, includes its test and leaves the game working](https://google.github.io/eng-practices/review/developer/small-cls.html), and it can be reverted alone. For code, 100 lines is usually reasonable and 1,000 too large. No equal evidence was found for scenes, textures or sound. Hold agents to this: AI tools [often produce large, complete features](https://dora.dev/capabilities/working-in-small-batches/).
- **Mistakes:** cleanup mixed with new behavior; unfinished work behind a switch with [no removal date](https://martinfowler.com/articles/feature-toggles.html); two people editing one level file. One engine can store [each placed object in its own file](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine).

### Team Shapes

| Shape | Meaning | Use |
| --- | --- | --- |
| **Strike team** (cell, pod) | [A small group from several disciplines formed for one feature](https://arxiv.org/pdf/2608.00313) | Name one lead, one outcome and an end condition |
| **Competency team** | [Specialists in one discipline](https://arxiv.org/pdf/2608.00313) who support every strike team | Owns standards; does not own features |
| **Component team** | Owns one shared part | Only where a part needs one careful owner. One software framework favors [lasting teams that deliver whole features](https://less.works/less/structure/feature-teams) over both this and temporary groups |

At one studio, [discipline leads own quality, strike team leads own the whole feature](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf). With agents, let one own the feature while separate reviewers hold each standard.

### Cadence

- **Change:** build and [smoke test](https://stevemcconnell.com/articles/daily-build-and-smoke-test/) the whole game at least daily, or after every change. A smoke test is a short check that the main parts run. Fix a broken build before other work.
- **Task and feature:** a sprint of [one month or less](https://scrumguides.org/scrum-guide.html), or [continuous flow with a limit on open work](https://kanbanguides.org/the-kanban-guide/2025.5/). One studio plans [at most 80% of a sprint, and three sprints ahead](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf) in decreasing detail.
- **Loop, system and area:** playtest [as often as a decision needs data](https://gamesuserresearch.com/run-better-internal-playtests/), not weekly by habit. Write the question first; see [Experimentation](problem-solving.md#experimentation).

## Moving Work Between Scales

- **Down:** hand over purpose, limits and acceptance criteria, not a solution.
- **Up:** hand over something playable and the decision it supports, not a percentage.
- **Escalate:** when a test fails, fix it at the smallest scale that owns the cause. If the limit itself is wrong, return it to the scale that set it. A scale may change anything that no other scale relies on.

**Changing a shared value** (a number, name, size or interface that others use):

1. Name its owner and list its users.
2. Show the evidence. One failing case suggests a local fix; the same failure in several places, a wrong value.
3. Let the owner decide and test it in the test map.
4. Change it in its one source, record the reason, rerun the affected areas and tell every user.

**Reopening a decision:** one adviser wants [one-way doors](https://ltpf.ramiismail.com/one-way-doors/), stage changes after which decisions reopen only when every reasonable alternative is exhausted. Recommended: lock what others build on, leave the rest open, and return only to the stage that made the broken decision, as in [Going Back](product-lifecycle.md#going-back).

## One Feature at Every Scale

**Illustration only.** The game, team and numbers are invented; the methods are those above. Ten people make a small climbing adventure with eight areas, and add a grappling hook. The core loop and system rows are prototypes, the area is a blockout, and the smaller scales are production work.

| Scale | What exists | Loop | Handed down | Handed up |
| --- | --- | --- | --- | --- |
| Product | Pillar: "Every height is reachable." The macro design introduces the hook in area 3 | Milestone review: does the pillar show in play? | The hook must open new routes; combat use is excluded | The pillar shows in the current build |
| Core loop | Spot a ledge, choose a route, climb, see the next ledge | Gray room, three anchors, five new players | The hook must add a choice, not a faster ladder | Four of five try a second route: keep it |
| System | Traversal. Any object may offer an anchor; the hook knows nothing else about it. Values: range, speed, cooldown | Gym with gaps from 6 to 14 m; hook, jump and fall together | Range 12 m; guideline for gaps, 10 m | Both numbers shown in the gym |
| Area | Area 3, layout pass: two routes over a 9 m ravine | Two of three outsiders miss the anchor; it is moved, and three new ones find it | Anchors must be visible from the approach | Layout accepted; lighting not started |
| Feature | "The player can cross a gap with the hook" | Build and play in turn: fixed anchor, aiming, swinging. "Pull enemies" is refused, because the product scale excluded combat | Three playable pieces, in order | All three are integrated in area 3 |
| Content item | Anchor ring: one mesh, one glow, two sounds, one attach point | Reviewed in area 3 at real distance | Size, color and budget class | Accepted; areas 4 to 8 can use it without code |
| Task | "[HOOK] Aim - show whether the target is in range" | A tester checks inside, at and beyond the limit | One check for each boundary | Verified |
| Change | A new in-range color, with its test | It vanishes against snow; revert, try a shape | Nothing | The shape is merged the same day |

**A result travels up.** A 13 m ravine in area 5 cannot be crossed.

1. At the change scale, raising the range to 14 m is one line. It is not made, because range is a shared value.
2. The task and the feature meet their criteria, so neither is reopened.
3. The area owner narrows the ravine to 10 m. Nothing else depends on it.
4. If three areas had needed 13 m, the system owner would retest the range in the gym and tell every area owner.

## Cutting Scope

Cut the amount of work and keep the standard; [cutting scope is not lowering quality](https://basecamp.com/shapeup/3.5-chapter-14). In a study of 200 postmortems, [too little time](https://arxiv.org/pdf/2009.02440) was the most frequent cause given for cut features, though in only nine cases. Plan the cuts before time runs out.

1. **Rank:** can the game [ship without it, and would quality suffer](https://media.gdcvault.com/GDC+2021/Designing+A+Production+Process+-+Presentation+-+Camouflaj.pdf)? Who would miss it, and which pillar does it serve?
2. **Cut at the highest scale you can.** A whole area or feature also frees its content, tests and translation. Otherwise drop variations.
3. **Keep the proof.** Never cut the test map, the performance check or the finishing time to save a feature.
4. **Close it:** record the decision and reason, then remove every reference in menus, dialogue, quests and data.

Hold a cut review at fixed points: after the vertical slice, at the middle of production and before alpha.

## Briefing Agents

| The request sounds like | Scale | Build it belongs to | Proof to demand |
| --- | --- | --- | --- |
| "Would it be fun if ...?" | Core loop | Prototype | A playable toy and one answered question |
| "Make the game look like this" | Area, one view of it | Beautiful corner | One screen in the engine, with hours recorded |
| "Show me what the game will be" | Product | Vertical slice | One finished piece, its cost and what is missing |
| "Does it all fit together?" | Product | Whole game, rough | A run from start to end |
| "Add combat" | System, then features | Prototype before slice; full feature later | A test room, then play in a real area |
| "Players get lost here" | Area | Blockout or current build | Watched play before and after |
| "Make the jump higher" | Shared value in a system | Any | A gym run and a list of affected areas |
| "Fix this" | Change | Current build | A test that failed before and passes now |

**State in the brief:**

- Scale and build, for example "one feature, prototype quality, to be thrown away".
- The player's purpose and the question to answer.
- What to leave out.
- Fixed values, budgets and interfaces, and who owns them.
- The level of done and the proof, including the test map to add or update. An agent can show that a build loads, that stated rules held in the scenarios it ran, and that real input leads from start to ending. It cannot show that no fault remains. People judge fun, feel and look; see [Checking an Agent's Build](#checking-an-agents-build).
- What the agent may change alone, and what it must escalate.

**Have the agent ask back** before it builds, when the brief does not say:

- Which decision depends on the result, and is the build kept or discarded?
- Which shared values would this change, and who else uses them?
- What gives way if time runs out?

**Refuse:** polish on an unproven idea, a feature that runs only in its test room, a changed shared value without a list of users, and "done" without a playable build.

### Checking an Agent's Build

The table and the advice are recommendations; the linked findings are the evidence behind them.

| Question | Evidence to ask for | Who decides |
| --- | --- | --- |
| Is a rule of the game kept? | A check of the game's state at every step, seen to fail on a planted fault | Script |
| Can a player reach and use every button and control? | A run with real key, pointer or touch input in the exported build | Script, then you |
| Does it move at the right speed and time? | Position and time from the game's state, against the values in the brief. Do not rely on a model that watches a recording: in a preprint on synthetic clips, models found faults that show only in motion [at close to chance](https://arxiv.org/abs/2605.21443) | Script |
| Does it look right? | Captures beside the reference | You |
| Does it run smoothly on a weak phone or computer? | Frame times on the [weakest supported device](#performance-budget); a browser's device mode is [only an approximation](https://developer.chrome.com/docs/devtools/device-mode) | Script, then you |
| Is it fun, fair and clear, and does it feel right? | People playing | You and new players |

- **A build that runs can still break its rules.** In a preprint on game logic tasks in one engine, [74% of failed scenarios](https://arxiv.org/abs/2609.21562) came from work that ran but broke a required behavior.
- **A clean report is not a pass.** In a preprint with one planted fault in each 3D scene, [about ten graduate students found 83% and the best agent tested 42%](https://arxiv.org/abs/2609.40325), although all were told the kind of fault. Ask what was covered and what was not checked.
- **Test systems together.** In a preprint on 60 tasks in one engine, [32% of the submissions that passed every check of the separate mechanisms](https://arxiv.org/abs/2612.34164) failed a check of how systems work together. Pause during an action, restart, and reload a save. Keep some of these as held-out tests, which the agent has not seen.
- **After the first playable:** order repairs of named faults, and keep the best build, not the latest. In a preprint with one model and 30 starting builds of small browser scenes, [human ratings rose after notes from players or developers and fell after an agent's checklist report](https://arxiv.org/abs/2611.38800). The fall has no reported significance test, and after adjustment for raters the lead of players' notes over the checklist was significant with only one of two tools. So play the build yourself, and send what you saw, what you expected, where, and what must stay.
- **New players:** one researcher recommends [six of each type of player for a round that looks for problems, and 100 for measuring](https://gamesuserresearch.com/how-many-players-do-i-need-for-a-playtest/). Do not let six decide which version is better.
- **Ideas:** write your own first. In a peer-reviewed experiment with 60 people on a writing task, not on games, those who [used a language model from the beginning had ideas closer to the model's own](https://arxiv.org/abs/2502.06197); the number of ideas did not differ significantly.
- **Connecting to an engine:** choose the technology before the agent reads makers' pages, which can steer it: [one framework's page for agents](https://phaser.io/llms.txt) tells assistants to start people on a product whose tools spend paid credits. Begin with files, command line and tests. For scenes and assets, look first for the engine maker's own connection. One maker warns that connected tools [run with your full local permissions](https://docs.unity.com/en-us/unity-cli/unity-cli-security), and that packages and assets can run code. Commit first, and keep secrets out of the project.
