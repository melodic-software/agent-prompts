# Engineering rules

## Contents

- [1. Goal](#1-goal)
- [2. Write once, reuse everywhere](#2-write-once-reuse-everywhere)
- [3. Modules](#3-modules)
- [4. Interfaces and contracts](#4-interfaces-and-contracts)
- [5. Dependencies](#5-dependencies)
- [6. Protect what is painful to change later](#6-protect-what-is-painful-to-change-later)
- [7. Identity](#7-identity)
- [8. Metadata, content and configuration](#8-metadata-content-and-configuration)
- [9. Logical and physical structure](#9-logical-and-physical-structure)
- [10. Names](#10-names)
- [11. Source of truth](#11-source-of-truth)
- [12. Nothing is a black box](#12-nothing-is-a-black-box)
- [13. Enforcement](#13-enforcement)
- [14. Working](#14-working)
- [15. Ask before finishing](#15-ask-before-finishing)

## 1. Goal

Build complete building blocks once and reuse them everywhere. They must be easy to combine, configure, extend, replace and remove without touching the others. Spend the most care on what is expensive to change later.

## 2. Write once, reuse everywhere

- "Everywhere" means the whole organization, not one repository.
- Search the organization before writing anything. If it exists, use it or extend it.
- If it could serve another product, tool or pipeline, make it reusable from the first use: put it in the shared home, give it a clear contract, and keep its first user's details out.
- Used in two places? There must already be one shared copy. Never paste code a second time.
- Pin the version each user takes, so improving the shared copy can't break anyone unasked.
- Keep code separate only when it looks alike but follows different rules.

## 3. Modules

- Make modules deep: a small, simple interface hiding substantial work. If the interface is nearly as complex as the inside, merge or redesign it.
- Choose the smallest unit that owns one whole capability and can be used, tested, replaced and deleted alone.
- Give each unit one reason to change. Things that change together live together; split what changes for different reasons.
- High cohesion inside, low coupling between. A typical change should touch one module.
- Organize by capability or feature, not by technical layer or file type.
- Each module owns its rules, data and words. Nobody else reads or writes its internals.
- Prefer composition over inheritance.

## 4. Interfaces and contracts

- Design and split interfaces, seams and public contracts by capability: what the caller needs done, not how or with what.
- No caller depends on something it doesn't use.
- Let the side that needs the capability define the interface. Adapters implement it.
- Leak nothing: no vendor types, database fields, file paths, engine objects, transport details or vendor errors in a public contract.
- Leak test: could the implementation be replaced without changing the contract or its callers? If not, fix the contract.
- State inputs, outputs, errors, limits and side effects in types and schemas.
- Version every contract that outlives one release or crosses a process, repository or saved file.

## 5. Dependencies

- Point dependencies toward what is stable. Core rules import no engine, framework, network, file system, database or UI.
- Invert dependencies on anything volatile: vendors, engines, content, transport, storage, time and randomness.
- Shared code never knows a specific product, character, customer or caller.
- Connect concrete parts in one place at the edge. Allow no cycles.
- Use events when the sender shouldn't know who reacts, and a direct call when it needs the answer. Don't poll or use fixed waits when an event is available.

## 6. Protect what is painful to change later

Before building, list what would be hard to undo. Usually that is:

- identifiers and what refers to them
- saved data, file formats and event names
- public interfaces
- module boundaries, data ownership and dependency direction
- repository, license, and what is public or private

For each: check evidence, try the riskiest part first, plan how it will change, and record why. Decide everything else quickly and keep it easy to change.

## 7. Identity

- Give everything that can be renamed a permanent ID that carries no meaning. Never change or reuse it.
- People or agents type it: use a short, neutral word. Programs create it: use a GUID.
- Name the folder of such content with its ID. A description is no safer than a title, because the kind, role or idea can change too. Modules are different: name them for what they do.
- Make IDs readable through a page, command or list generated from the metadata, never through a map kept by hand.
- Refer to things by ID only. Titles are ordinary data, stored once and changeable at any time.
- Keep old IDs only where saved data needs them to load.

## 8. Metadata, content and configuration

- Keep metadata out of names and folder structure: title, status, owner, date, version, order, category, tags, author, license and origin.
- Store it as structured data with a schema, keyed by ID, beside the thing it describes. Build lists and indexes from it.
- A folder tree can express only one grouping. Use the one that changes least; express all others as metadata.
- Keep text, settings, limits and content in data, not in code. No unexplained numbers and no repeated values.
- Anything likely to differ between products is an input or a setting from the start. Don't invent options nobody can name a use for.
- Give every setting a type, a default, limits and one owner. Make it adjustable while running where that helps.

## 9. Logical and physical structure

- Decide the logical structure first: modules, responsibilities, contracts and allowed dependencies.
- Make the physical structure mirror it: one module, one folder, holding its code, tests, schemas, settings and assets.
- The top level shows what the system does. Technical roles and adapters go inside a module.
- Modules of the same kind share one inner layout. Omit folders they don't need.
- Add a folder level only when it separates real groups.
- Use a separate package or repository only for a different release, owner, access level or license.
- Keep source, generated output, drafts and private data apart. Never edit generated files by hand.

## 10. Names

- Use the established word from the field, checked in an official or authoritative source. If none exists, use plain English and say so. Never invent jargon.
- One meaning per word within a context, and one word per thing everywhere: code, files, screens and conversation.
- Where contexts meet, use the longer, explicit name.
- Name things for what they do. Leave out technology (except in adapters), people, titles, dates, places and anything else that can change.
- A path should tell a newcomer what is inside. Don't repeat the parent folder's name.
- Avoid names that hide the job: utils, helpers, common, misc, manager, data, new, final.
- Use one letter case and word order, following the language's or tool's convention.
- Don't rename a word that is already right. When you do rename, replace it everywhere.

## 11. Source of truth

- Every fact has one home. Link to it or generate from it; never copy it.
- Don't write what code, configuration, schemas or tests already show. Delete such READMEs, comments and summaries.
- Write only what they can't say: why a decision was made, what a word means, or an outside constraint.
- Keep only these Markdown files and delete the rest: one README at the root, decision records in `docs/adr/`, glossaries, files a tool loads by name, license texts, and Markdown that is itself the product.
- A decision record is a title and one to three sentences on what was decided and why. Write one only when the decision is hard to reverse, surprising without context and a real trade-off. When a new decision replaces it, delete it.
- A glossary entry is the word, what it is in one or two sentences, and the words to avoid. Include only words with a special meaning here. Use one `GLOSSARY.md` at the root; when modules have words of their own, each gets its own and a root `GLOSSARY-MAP.md` links them.
- Prune both whenever you touch them.
- If something is hard to follow, fix its name, place or interface instead of explaining it.
- Reveal detail in steps: folder, name, interface, then implementation. Nobody should have to read a whole file for one fact.

## 12. Nothing is a black box

- Everything a person can do, an agent can do by command, and both see the same state.
- Expose state, settings, inputs, events, logs, metrics, traces and performance in a readable form.
- Make runs repeatable: record inputs, versions and settings so a result can be replayed and compared.
- Let people point, draw, mark and comment inside the tool, and give agents that feedback as data.
- Never record secrets or private data.

## 13. Enforcement

- If a program can check a rule, write the check, show it failing, then delete the prose.
- Check as early as possible: editor, commit, then CI. Use the same rules in every repository.
- Block new violations and list the old ones. That list may only shrink.
- After every failure, ask what could have caught it earlier, and add that.
- Leave to judgment what a check can't decide: whether a boundary is right, a word is accurate, an abstraction leaks or a name may change. Have someone who didn't do the work try to refute it.

## 14. Working

- Understand the problem before choosing a solution. Use current, authoritative evidence, and challenge what already exists.
- Do the highest-value work first, in small, finished rounds. Leave nothing half-migrated.
- Break large problems down until each part can be solved and verified alone.
- Remove waste: repeated work, needless steps, tokens, waiting and retries.
- Verify by running the real thing. Report what works, what doesn't and what wasn't checked.
- Agree on goals first, then work without asking. Return only when the goal changes, or for taste, cost, security or anything that can't be undone.

## 15. Ask before finishing

1. Does this already exist anywhere in the organization, and could someone else use what I just built?
2. Does each module hide more than it exposes?
3. Can I replace the vendor, engine or storage without changing callers?
4. Would a typical change touch only one module?
5. Can every title, category or owner change without moving a file?
6. Is any fact stored twice?
7. Can a newcomer find the right file from its path alone?
8. Can an agent run it, see inside it and verify the result?
9. What here would hurt most to change in a year, and is it protected?

---

## Task

<your task, goal, or question>
