# Modular Design

How to place boundaries so that parts of a game, a tool or other software can be changed, configured, extended and reused. A link supports the statement it is attached to; a statement without one is this guide's synthesis or recommendation. Learn the concept, not the menu: one engine maker is [reported to be dropping its visual scripting graphs](https://www.gamedeveloper.com/programming/unreal-engine-6-to-remove-blueprints-and-actor-gameplay-framework-from-the-beginning) in its next major version.

| Question | Guide |
| :--- | :--- |
| Who builds what, at which scale, and when is it done? | [Game Development](game-development.md) |
| What are coupling, an interface contract, a trade study? | [Problem Solving](problem-solving.md#solution-design) |
| What must each stage deliver before the next begins? | [Product Lifecycle](product-lifecycle.md#gates-across-fields) |
| How is a kit of matching art pieces made? | [Production Pipelines](production-pipelines.md#modular-environment-kit) |
| How do I run agent sessions? | [Working with AI](working-with-ai.md) |

## Contents

- [Five Goals](#five-goals)
- [Layers](#layers)
- [Drawing a Boundary](#drawing-a-boundary)
- [Proving a Boundary](#proving-a-boundary)
- [When to Generalize](#when-to-generalize)
- [Data or Code](#data-or-code)
- [Configuration](#configuration)
- [Extension](#extension)
- [Content Over Time](#content-over-time)
- [Test Support as Part of the Module](#test-support-as-part-of-the-module)
- [Costs and Failure Cases](#costs-and-failure-cases)
- [Briefing Agents](#briefing-agents)

## Five Goals

These are different properties, and having one does not give you the others.

| Goal | The part | Main cost | Test | When to buy it |
| :--- | :--- | :--- | :--- | :--- |
| **Modular** | [Hides one design decision](https://www.win.tue.nl/~wstomv/edu/2ip30/references/criteria_for_modularization.pdf) behind a small interface | Indirection; an interface to maintain | Replace its inside; no caller changes | From the first version |
| **Configurable** | Offers chosen values that change without a code edit | Every option adds combinations to test | Each setting has a named user, a range and a test at each end | When somebody named needs a different value |
| **Extensible** | Accepts new behavior without an edit to itself | Each public extension point is a promise | Add and remove one extension; the base stays untouched | At the first real extension |
| **Generic** | Knows nothing about any one product | Analysis; a scope that is too wide has [little in common](https://www.dre.vanderbilt.edu/~schmidt/PDF/Commonality_Variability.pdf) | No product name or rule inside; works with inputs the first user does not have | In the interface, from the first use; never as unused function |
| **Reusable** | Works unchanged in a second, different product | Owner, documentation, releases, support | A second real product uses it with no edit | Placed for reuse at once, *proven* only by the second user |

Start with modular: without a boundary, settings and extension points spread everywhere. "Make it flexible" is not a requirement until it names a goal, a user and a test.

## Layers

A layer groups parts by who else could use them. Each may depend only on layers to its right, which this guide calls lower:

```text
Game  -->  Family  -->  Shared core  -->  Engine
```

| Layer | Holds | Test question | Rough equivalent in other software |
| :--- | :--- | :--- | :--- |
| **Engine** | Services any game needs: rendering, input, timers | Would a game of any genre need it? | Platform, framework |
| **Shared core** | Your own parts without genre rules: save versioning, a hit record | Can you describe it without naming a genre? | Shared library |
| **Family** (genre) | Rules that similar games share: combo windows, stagger | Would another game of this family keep the rule? | Domain module |
| **Game** | One title's rules, content and tuning | Does it name a character, place or value of this title? | Application |

Put a part in the lowest layer whose vocabulary describes it completely, and split it if half fits lower. The four layers are a chosen model: engines document [engine and project levels](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine), and one sample game [separates shared shooter rules](https://dev.epicgames.com/documentation/en-us/unreal-engine/lyra-sample-game-in-unreal-engine) from its maps and modes, but where an engine ends is [an unsettled topic](https://arxiv.org/pdf/2004.05705). Real engines are untidy: in three open-source ones the core often [depended on graphics code](https://arxiv.org/pdf/2303.02429).

### Dependency Rules

- **One-way dependency:** The specific may use the general, never the reverse. One engine states why: it [must build without any project](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine). Declare allowed dependencies in each part's manifest, so that [code can reach nothing else](https://docs.unity3d.com/2022.3/Documentation/Manual/ScriptCompilationAssemblyDefinitionFiles.html). Where the language has no such unit, a script must fail the build on a forbidden import.
- **Dependency inversion:** When a general part needs specific behavior, it [declares an abstract interface](https://www.cs.utexas.edu/~fares/papers/Stability.pdf) and the product implements it.
- **Dependency injection:** The caller [hands a part what it needs](https://docs.godotengine.org/en/stable/tutorials/best_practices/scene_organization.html), such as clock, storage or random numbers. A part that fetches them from globals is hard to test or move alone.
- **Stable dependencies principle:** Depend on what is [hard to change because much rests on it](https://www.cs.utexas.edu/~fares/papers/Stability.pdf), which does not mean finished or good. Keep vendors, tuning and untested ideas out of the core.
- **Mediator:** Two low-level systems never call each other; [a higher one passes data between them](https://bitsquid.blogspot.com/2011/01/managing-coupling.html). For footsteps, the game reads the animation event and the ground material, then asks for the sound.
- **Ports and adapters:** The core states a need in its own words (port), and [a thin translator](https://alistair.cockburn.us/hexagonal-architecture) connects the real technology (adapter). Use it for input, storage, time, randomness and vendor services. No source read supports wrapping a whole engine in order to switch later.
- **Composition over inheritance:** Build objects from [small components with one job each](https://gameprogrammingpatterns.com/component.html) instead of a deep class tree, so that a second game can take only what it wants. The price is wiring; one conversion [took two years](https://cowboyprogramming.com/2007/01/05/evolve-your-heirachy/) beside yearly releases. A small game may not need it.

### Crossing a Boundary

Use the least hidden mechanism that keeps the direction right.

| Mechanism | Use it when |
| :--- | :--- |
| Direct call | The specific part calls the general one |
| Return value, callback | A general part must answer whoever called it |
| Polling | [Few things are watched](https://bitsquid.blogspot.com/2011/02/managing-decoupling-part-2-polling.html) and the code already runs every frame |
| Event | Unrelated systems react to [something that has happened](https://docs.godotengine.org/en/stable/tutorials/best_practices/scene_organization.html), stated in the past tense |
| Queue | Sender and receiver must be [separated in time](https://gameprogrammingpatterns.com/event-queue.html) |

Events against polling is contested: one engine vendor [promotes events](https://unity.com/how-to/architect-game-code-scriptable-objects), while one engine developer [prefers polling where it is possible](https://bitsquid.blogspot.com/2011/02/managing-decoupling-part-2-polling.html). Either way, a reader must be able to list everyone who responds.

Interfaces and messages have [some cost at run time](https://gameprogrammingpatterns.com/architecture-performance-and-games.html). Where a boundary is crossed thousands of times in a frame, pass whole lists across it, and measure before you remove it.

### Units of Separation

A **module** is compiled as a unit and controls what others see. A **plugin** can be [switched on or off](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine). A **package** is [versioned and shared](https://docs.unity3d.com/6000.0/Documentation/Manual/CustomPackages.html). Recommended: start with a module, make it a plugin when a product must run without it, and make it a package when a second repository takes releases. Until the interface settles, [keep the first products and the shared part in one code base](https://martinfowler.com/bliki/HarvestedPlatform.html). Splitting a game into many libraries [may be more trouble than it is worth](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-modules-in-unreal-engine).

## Drawing a Boundary

Cut where a decision is likely to change, not where one processing step ends. In the classic comparison, a division by order of steps let [one changed decision reach every module](https://www.win.tue.nl/~wstomv/edu/2ip30/references/criteria_for_modularization.pdf).

This order is recommended here. Steps 1 to 7 apply at first use, steps 8 and 9 when a second user arrives.

1. **Name the job** in one sentence without "and". A title's name or a genre's rule in that sentence tells you the layer.
2. **Name the family.** List the real, committed or plausible products that would use the part. "Our side-scrolling action games" is a scope.
3. **Analyze commonality and variability.** List what is [always true, what varies and over which range](https://www.dre.vanderbilt.edu/~schmidt/PDF/Commonality_Variability.pdf). Do not build guesses.
4. **Set the binding time** of each variation: [fixed in the specification, in the build or at run time](https://www.dre.vanderbilt.edu/~schmidt/PDF/Commonality_Variability.pdf). Later binding gives flexibility and more states to test. Use data for values, a component for behavior, a build setting for platforms.
5. **List what is likely to change**, such as device, vendor, save format or rules, and give each such decision one owner.
6. **Choose the lowest fitting layer, then fix direction and interface.** Inject everything the part needs, and publish the least.
7. **Place it.** If it could serve another product, it goes into its shared home now; if it can serve only one feature, it stays there. Run those of tests 1 to 7 in [Proving a Boundary](#proving-a-boundary) that apply.
8. **Bring in the second user** and record every edit it forces.
9. **Sort each edit.** Same rule in both: move it into the shared part. Different value: make it data. Different behavior: let the product supply it through an interface. Different purpose: split the part.

### Worked Example: Melee Attack

An illustration, not taken from a source.

| Piece | Layer | Reason |
| :--- | :--- | :--- |
| Overlap test, timers, animation playback | Engine | Any game needs them |
| Hit record (source, target, amount, tags), hit receiver | Shared core | States that a hit happened, not what it means |
| Health loss, combo window, block, stagger | Family | Rules that similar action games share |
| Attack values, one boss's attack order, sounds | Game | Content of one title |

- **Always true:** one hit is reported once. **Varies:** amount and tags, set by designers in a table.
- **Named uses:** health loss reads the amount; block and sound read the tags. A field that nothing reads is left out.
- **Direction:** the core announces "hit landed". Stagger reacts in the family layer, sound and camera shake in the game layer; the core names none of them.
- **Foreign input (test 4):** a falling rock, which has no attacker and no combo, reports a hit without an edit to the core.
- **Claim:** "in the shared home, one user", because the rock is in the same game. Only a second game can change that.

## Proving a Boundary

The tests and their thresholds are recommended here.

| # | Test | Do | Pass | When |
| ---: | :--- | :--- | :--- | :--- |
| 1 | **Direction** | Build the part with every higher layer absent; then add one forbidden import | The first builds, the second fails | Build: every change. Planted import: when the check is set up or edited |
| 2 | **Alone** | Run its test map or test suite in an empty project with only its declared dependencies | It passes with no missing reference | Every change |
| 3 | **Headless** | Drive its rules with substitutes for screen, input, clock and storage | Fixed inputs give the expected result, within a stated tolerance | Every change; not for purely visual parts |
| 4 | **Foreign input** | Feed it valid inputs that its first user never produces, with made-up names and values | The expected result, with no edit to the part | Every change |
| 5 | **Removal** | Switch it off | The product builds and runs; a save made with it loads or explains why not; only the feature is missing | Each milestone, for optional parts |
| 6 | **Swap** | Put a stub or a second version behind the same interface | It builds, and no caller is edited | When first published |
| 7 | **Vocabulary** | Search it for a kept list of words that belong to higher layers: titles, characters, places, genre terms | No hit without a recorded reason | Every change |
| 8 | **Second product** | A different real product uses the released version | Only data, adapters and new product code are written | Before calling it proven reusable |
| 9 | **Independent release** | One product upgrades, another stays on its pinned version | Both build and run | Before a second team depends on it |

- **Tests 1 to 7 show separation; only test 8 shows reuse,** and only for the products tried. A sample made by the part's own author is weaker evidence.
- **A test map inside the full project is not proof.** Globally loaded objects are [present in whichever scene you run](https://docs.godotengine.org/en/stable/tutorials/best_practices/autoloads_versus_regular_nodes.html), so a tangled feature can still appear to work alone.
- **Failing test 8 the first time is normal.** Sort the edits by step 9. Repeated unrelated failures mean that the family is too broad.
- Outside games, high delivery performance goes with teams that can [test and release without waiting for others](https://dora.dev/capabilities/loosely-coupled-teams/).

## When to Generalize

"Generalize" mixes four decisions with different prices: **where** the part lives, what its **interface** assumes, how much **function** it has, and what you **claim** about it. Decide them separately.

### Evidence on Each Side

| Position | For | Against |
| :--- | :--- | :--- |
| **First use** | One university course advises an interface general enough for other uses, with functions for today's needs only, as [simpler and deeper](https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign). One studio built its game from abstract reusable parts and [used them again in very different genres](https://www.gamedeveloper.com/design/postmortem-i-thief-the-dark-project-i-) | That studio reports higher cost and conflict with schedule and demos. One experienced practitioner has [always seen platforms built before their products work badly](https://martinfowler.com/bliki/FoundationPlatform.html) |
| **Second use** | Extracting from a working product lets [real use define the interface](https://martinfowler.com/bliki/HarvestedPlatform.html). One studio's rule was that engineering work [must serve more than one place](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-) in the game. The [product line that paid](#costs-and-failure-cases) was extracted when a second edition was wanted | Two similar products can share an accident; assumptions of the first user have had time to spread |
| **Third use** | A [rule of thumb](https://blog.codinghorror.com/rule-of-three/): try a part in three applications before calling it reusable. One cost model puts the pay-off of extraction at [three products against separate development, five against copying](https://wwwiti.cs.uni-magdeburg.de/iti_db/publikationen/ps/auto/thesisKrueger.pdf) (student thesis) | Neither is a measured law. Copies drift meanwhile: in one study 52% of groups of copies had become inconsistent, 28% of those by accident, and [every second to third accident was a fault](https://arxiv.org/pdf/1701.05472) |
| **Copy and keep both** | In samples from two programs, the authors judged [33% to 71% of copies good](https://plg.uwaterloo.ca/~migod/papers/2008/emse08-ClonePatterns.pdf), for example where variants must evolve apart | In the same samples they judged 14% to 57% harmful. A shared change must be [repeated in every variant](https://wwwiti.cs.uni-magdeburg.de/iti_db/publikationen/ps/auto/thesisKrueger.pdf) |

**No controlled study was found** that compares sharing from the first use with later extraction. Most sources read favor extraction from real products, and those that discuss unused function warn against it.

### Recommended Rule

Decide location and interface at the first use, function by present need, and the claim by evidence.

| Situation | Do |
| :--- | :--- |
| The part could serve another product | Put it in its shared home at first use. Its interface does not name or import the first user, it has [no option without a named use](https://martinfowler.com/bliki/Yagni.html), and test 4 covers it |
| It can serve only one feature | Keep it beside that feature |
| The same logic exists in two places | Treat it as a defect and extract it at once |
| Code looks alike but follows different rules | Keep it separate; record why if a reader would take it for a copy |
| No second user has appeared | Leave it in place, claim "one user", and add nothing for imagined ones |
| You want to call it proven reusable | Show a second real user. A third, unlike the first two, is stronger evidence |

This rule is a preference, not a finding: it departs from most sources read, on location only. Direction and a neutral name are cheap at the start, while a part that waits absorbs its first user's assumptions and invites a copy. The risk is a misjudged future user; the limits in the first row keep that mistake small.

- **Wrong abstraction:** If shared code gains a parameter and a branch for each user, [put the code back into each caller](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction), delete what that caller does not use, then extract only what is still the same rule.
- **Throwaway copy:** Copy freely in an experiment that will be deleted. A copy that ships is either the same logic, which gets extracted, or different rules, which get a recorded reason.

### Decide Early

These four are costly to change once saved data or other people rely on them. "Early" is inferred from that cost, not measured.

| Decision | Why it cannot wait | Minimum now |
| :--- | :--- | :--- |
| **Identifiers** | Saves, levels and mods refer to them | A permanent identifier apart from name and location, never used twice |
| **Save versions** | A file without a version cannot be converted safely | A version number and one tested conversion |
| **Dependency direction** | Links back to a product are costly to untangle | Test 1 in the build |
| **Network formats** (if online) | Old and new versions meet | Versioned messages; [retired field numbers stay reserved](https://protobuf.dev/programming-guides/proto3/) |

## Data or Code

**Data-driven design** means that the program sets what is possible, and [files outside the code say what exists](https://www.cs.cornell.edu/courses/cs3152/2024sp/lectures/lecture12/slides-12.pdf). Rule of thumb (synthesis): data for what varies and what a named person will change; code for what must always hold. Take the first row that fits; a later row may add an override on top, such as remote tuning of a table value.

| Question | Home | Usual editor | Validation |
| :--- | :--- | :--- | :--- |
| Must it always hold, or is it an algorithm? | Code | Programmer | Unit test |
| Does it differ between items of one kind? | Table or data asset | Designer | Schema, range |
| Does it differ on one placed copy only? | Override | Level designer | List of differences |
| Is it a new mix of existing behavior? | Components, effects, tags | Designer | Test map, automated test |
| Is it new behavior that changes often? | Script | Technical designer | Script test, error report |
| Does a developer need it to diagnose? | Console variable, debug command | Developer | Absent from release |
| Must it change after release without a build? | Remote configuration, flag | Live operations | Range, rollback |
| Is it a player's preference or need? | Player setting | Player | Default, description, saved |
| Do only some players own it? | Optional package | Content team | Tested present and absent |

- **Type object:** Use one class in code and [one data record for each kind](https://gameprogrammingpatterns.com/type-object.html) of enemy, item or product. Keep the shared description, the live state and the saved state apart from the first version. Records describe values well and behavior poorly.
- **Schema:** Give every field a type, unit, range, default and one line of help, and generate the editor from it. A studio with raw text files found [977 records carrying the same ignored line](https://technology.riotgames.com/news/content-efficiency-game-data-server).
- **Data validation:** Run [automatic checks on content](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-validation-in-unreal-engine) on save, before submission and over the whole project on the build machine. Prove them with a broken file at each point; the message must name the file and the repair.
- **Done when:** a designer adds one more item of an existing kind without a programmer.

### Where to Stop

- **Soft coding** moves into data [logic that belongs in code](https://thedailywtf.com/articles/soft_coding). Its end state is the **inner-platform effect**: a system so customizable that it becomes [a poor copy of the platform](https://thedailywtf.com/articles/The_Inner-Platform_Effect) it was built with.
- **Warning sign:** records gain "if", "unless", loops or variables. Use a real scripting language or code.
- **Question to ask:** who will edit this without a programmer? If nobody will, move it back to code.
- **Too many options:** A setting needs a named user, a real difference between users and a test; otherwise it is a constant. In a study of server software, up to 54.1% of settings were [set by fewer than 1% of users](https://cseweb.ucsd.edu/~tixu/papers/fse15.pdf), and removal ran almost seven times slower than addition. Do not cut accessibility options on this evidence.

How far to go is contested: one studio talk [aims to take compiled code out of the game](https://www.gamedevs.org/uploads/data-driven-game-object-system.pdf), while the soft coding commentary, from business software, argues the opposite. Decide by who edits and how slow a rebuild is.

## Configuration

| Mechanism | What to do | Common failure |
| :--- | :--- | :--- |
| **Data table** | Use [rows of one shape](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine) for values compared in bulk. If a spreadsheet is the master, import by script and forbid edits elsewhere | Ignored columns hide spelling mistakes |
| **Data asset** | Use [a typed asset](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) for each item that has rich references or its own editor | Direct references can load everything they link to |
| **Variant, override** | Store only differences; keep inheritance shallow | An override [always wins](https://docs.unity3d.com/6000.0/Documentation/Manual/PrefabInstanceOverrides.html), so later base edits miss it silently |
| **Tag** | Register names in [one hierarchical dictionary](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) with an owner; let rules ask about categories | Free text gives near-duplicates; tags that carry numbers hide logic |
| **Effect record** | Describe a change to attributes with [duration, conditions and stacking](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine). Worth it when three or more features change the same numbers | Undefined order gives different results |
| **Console variable** | [Name, type, default, help text and flags](https://dev.epicgames.com/documentation/en-us/unreal-engine/console-variables-cplusplus-in-unreal-engine) in code; copy good values back into authored data | Tuned values live on one machine; switches ship as cheats |
| **Per-feature data layer** | Group all data differences of one feature and [switch them as a unit](https://technology.riotgames.com/news/content-efficiency-game-data-server) (one studio's method) | Each layer is one more combination |
| **Difficulty preset** | Name the levers first; a preset is a set of values. Let players [change it at any time without losing progress](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-108-difficulty-options) | One global multiplier cannot help a player who struggles with only one skill |

### Rules That Need Writing Down

- **Stacking rules:** Before authoring many effects, state the order of modifiers, whether equal effects refresh, add, cap or stay separate, and what happens at the limits. Test applying, expiring, stacking, removing and saving in mid-effect.
- **Scope and precedence:** Fix one order for [which source wins](https://dev.epicgames.com/documentation/en-us/unreal-engine/console-variables-cplusplus-in-unreal-engine) among defaults, files, services and commands, and declare [where each setting applies](https://lua-api.factorio.com/latest/classes/LuaSettings.html), such as startup, the whole running game or one player. A tool should answer for any setting: value, source, default, who may change it, and when it takes effect.
- **Feature flags:** Release, experiment, operations and permission flags [differ in lifetime and in how often the decision changes](https://martinfowler.com/articles/feature-toggles.html). Choose the path at one point in the code, make "off" the old behavior, and give each flag an owner and a removal date that a check enforces. Turning a flag off may not undo saves made while it was on; one game warns that worlds with experiments [may crash, break or fail after an update](https://learn.microsoft.com/en-us/minecraft/creator/documents/experimentalfeaturestoggle).
- **Live tuning:** [Remote configuration](https://docs.unity.com/en-us/remote-config) overrides shipped values without a build, and so skips the tests that a build gets. Require complete shipped defaults, permitted ranges, history, rollback, and the configuration version in every fault report. The game must start with the service unreachable.

### Combinations

Make bad combinations impossible first. Then test the shipped mix, everything off, everything on and each option alone, and generate sets that cover every pair. Pairs alone [may miss 10% to 40% or more of faults](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-142.pdf), by evidence from other software, so cover triples where a fault would destroy progress.

## Extension

- **Extension point:** A documented place where a package adds something without an edit to the base. Build it at the first real use, because speculative plug-in systems [hide the code that does the work](https://gameprogrammingpatterns.com/architecture-performance-and-games.html). Prove it by moving one existing feature into a package.
- **Optional feature unit:** Keep a feature's code, data, tests and debug commands together, so that the host can [activate and deactivate it](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-features-and-modular-gameplay-in-unreal-engine) and never names it. Prove it with test 5.
- **Scripting tiers:** Offer each user the smallest tier that is enough: prepared triggers, then a graph or simple script, then a full language. In one studio programming kept many designers from the full tier, and [the prepared triggers were adopted](https://www.gamedeveloper.com/design/postmortem-i-thief-the-dark-project-i-). Before building your own language, plan [its editor and debugger](https://gameprogrammingpatterns.com/bytecode.html), because existing tools will not work on it. One language or several is contested.
- **Mod support:** Treat it as a product goal with a support owner. Define the manifest, [load order and dependencies](https://lua-api.factorio.com/latest/auxiliary/data-lifecycle.html), separate [stable and experimental interfaces](https://learn.microsoft.com/en-us/minecraft/creator/documents/scriptversioning), and which mod changed what. Packages [can carry malicious code](https://docs.godotengine.org/en/stable/tutorials/export/exporting_pcks.html).
- **Content package:** A versioned bundle that brings its own data, tests and list of dependencies. It depends on the base only.
- **Published interface:** Users come to rely on [every observable behavior](https://www.hyrumslaw.com/), even accidental behavior. Publish little, [number breaking changes as major versions](https://docs.unity3d.com/6000.0/Documentation/Manual/upm-semver.html), let each product pin a version, and never upgrade close to release. Pinning is contested: engineers at one large company argue for [everyone using the newest version](https://abseil.io/resources/swe-book/html/ch21.html), and call it costly outside such an organization.

## Content Over Time

**Add-on content is an early constraint, though it ships last.** One console maker's [rules on saves and packages](product-lifecycle.md#production-readiness) constrain the first save format. They also exclude a second pack that needs the first, and any main feature that [requires a purchase](https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/console-certification-requirements-and-tests). Other makers' rules were not read.

| Decide or prove | Recommended stage |
| :--- | :--- |
| Whether patches, expansions, mods, more languages or online play are goals | Concept |
| Identifiers, save version, package boundaries, text lookup; one dummy package; one converted save | Pre-Production |
| Schema, validation, test map and debug commands with each feature | Production |
| No new kinds of data; combination matrix; archived saves; rehearsed patch | Finishing |
| Archive the released content; retire flags and layers | Release, Operation |

- **Redirect:** When content is renamed or moved, map [the old name to the new one](https://dev.epicgames.com/documentation/en-us/unreal-engine/core-redirects-in-unreal-engine) so that saves, levels and mods still load. Define a placeholder or a refund for removed items. Done when a renamed item survives in an old save.
- **Versioned save:** Store format version, game version and active packages, and save durable facts, [not derived values](https://docs.unity3d.com/6000.0/Documentation/Manual/script-serialization-best-practices.html). Convert step by step and [record which conversions ran](https://lua-api.factorio.com/latest/auxiliary/migrations.html). Load a library of real saves from every release in automated tests; an older version must refuse a newer save without damage.
- **Missing package:** Decide what a save, a level and an online session do when a package is absent. Test the base alone, each package alone, all together, and a save made with a package and opened without it.
- **Patch:** Group files by level or feature, [keep their order stable](https://partner.steamgames.com/doc/sdk/uploading) and archive the exact release. Rehearse with one changed texture: the download should be close to its size, not to the size of the file that holds it.
- **Shared improvements:** Ship new general capability to everyone in the base, and only content in the package. One studio dropped separate base and expansion branches because [merging was painful](https://www.factorio.com/blog/post/fff-367).
- **Text:** Look it up by key and language from the first screen, and run the test maps with [pseudolocalized text](product-lifecycle.md#localization).

## Test Support as Part of the Module

Recommended here as the definition of done for any shared or player-facing part:

- **Test map:** a small level, screen or script that starts the part directly and uses the real data; for the kinds, see [Test Maps](game-development.md#test-maps). Include obstacles and bad conditions, because one studio's open test level [hid a fault that reached players](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf).
- **Switches:** a command to reach each state, registered by the part itself. Log their use in fault reports and saves, and remove them from release.
- **Inspector view:** live internal values, and the reason for the last decision.
- **Automated test:** one fixed situation that passes or fails without a person. Prefer many fast rule tests and few level tests: at one studio [70% checked single game objects and 5% ran in a level](https://media.gdcvault.com/gdc2019/presentations/Masella_Robert_AutomatedTestingOf.pdf). Plant a wrong value to see the test turn red. For cost and timing, see [Automatic Runs](game-development.md#automatic-runs).

## Costs and Failure Cases

| Case | What happened | Lesson |
| :--- | :--- | :--- |
| **Engine without a game** | Developers spend years on an engine [without learning what it is for](https://gameprogrammingpatterns.com/architecture-performance-and-games.html) | Build beside a real product |
| **Genre bias** | A publisher moved its studios to one engine made for shooters. The first role-playing team found [no way to save and load](https://kotaku.com/how-biowares-anthem-went-wrong-1833731964) and [no inventory](https://kotaku.com/the-story-behind-mass-effect-andromedas-troubled-five-1795886428) (press reports, partly anonymous) | Before adoption, build the three riskiest needs in it; cost every gap |
| **Moving target** | A team shared an unfinished engine. It got fixes and freedom, and also new bugs, and sometimes [wished for a frozen one](https://www.gamedeveloper.com/design/postmortem-irrational-games-i-system-shock-2-i-) | Pin versions; agree who fixes what |
| **Licensed engine** | A solid base for three programmers, but it [saved less time than expected](https://www.gamedeveloper.com/design/postmortem-ion-storm-s-i-deus-ex-i-) | Budget for learning code you did not write |
| **Global framework** | A root class or serializer that every part must follow becomes [nearly impossible to change](https://bitsquid.blogspot.com/2011/01/managing-coupling.html) | Keep parts free of common base types |
| **Product line that paid** | In a 55-week study a mobile team moved to a shared core when a second edition was wanted. It delivered [six more editions, against two by a parallel team, with better quality](https://pmc.ncbi.nlm.nih.gov/articles/PMC8093953/) (one project, no random assignment) | Sharing pays when several real products exist |

- **Price of reuse:** Reports range from one company's estimate of [about 1.5 times](https://bitsavers.trailing-edge.com/pdf/ibm/IBM_Systems_Journal/324/poulin.pdf) the normal effort to [three times as hard](https://blog.codinghorror.com/rule-of-three/). Neither measures games; treat them as warnings.
- **Four costs of early function:** [building it, delaying something else, carrying it, repairing a wrong guess](https://martinfowler.com/bliki/Yagni.html).
- **Core asset:** A shared part is [built and kept for several products](https://star.cc.gatech.edu/documents/PeterAbowd/introduction%20to%20product%20Lines.pdf). Give it an owner, a list of users and time outside any one product's schedule, or the next deadline will bend it.

## Briefing Agents

Recommended here. State these in the request, because "make it reusable" alone invites unused options.

| State | Example |
| :--- | :--- |
| Job and layer | "Shared core: records hits. It has no rule about what a hit means" |
| First user, other plausible users | "First the action game; a puzzle game could use it for falling blocks" |
| What varies, with range and editor | "Amount, 0 to 9,999, set by designers in a table" |
| What must never vary | "One hit is reported once" |
| Allowed dependencies | "Engine math and timers only" |
| Out of scope | "No critical hits, no networking, no option without a listed use" |
| Early decisions | "Nothing in this part is saved or sent", or its identifiers and version numbers |

Demand proof:

1. Commands and output of tests 1 to 4 and 7, with the forbidden import shown failing.
2. A list of public functions and settings, each with its user. Delete what has none.
3. The test map, opened by the command given, and one planted fault that turns the test red.
4. The search terms and results showing that the logic did not already exist, and that no copy remains.
5. The claim in exact words: "in the shared home, one user" or "proven reusable, used unchanged by these two products".

When the second product arrives, ask for the list of edits it forced before you accept any new option. See also [verification loops](working-with-ai.md#17-build-verification-and-feedback-loops-directly-into-the-workflow).
