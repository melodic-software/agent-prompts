# Keep the Prompt Composer for people and agents

The owner copies prompts from the hosted page, and agents need the same catalog and the same composed text. The composer was removed once because no program used its output and agents read the prompt files directly. That missed the person who used the page, and nobody had checked for visits. We keep one composition engine in `web/src/domain/` with two front ends: the static page for people and the command-line tool for agents.

## Considered options

- **Prompt files only:** agents can read them, but a person must find, combine and fill in prompts by hand.
- **Page only:** agents would have to rebuild prompts with their own rules, which would drift from the page.
- **A hosted service:** needs a server, access control and upkeep for content that is public and static.

## Consequences

- A change to the prompt library can break the page, so the checks build and test it with every content change.
- GitHub Pages gives no visit data. Before a removal, ask the owner about use and say that the data is missing.
