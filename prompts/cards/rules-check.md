Rules check: test the current plan, diff, or finished work against the rules that govern it:

- Read the rules from disk, not from memory: `ROOT.md`, every file its Read When table names for this work, and the repository's own instructions and overrides.
- Test the work against each rule. Name every broken rule with its source, the breach at `path:line`, and the fix; call a rule met only with evidence.
- Fix breaches inside the task's scope and rerun the checks they touch. Report the rest with the reason each one stays.
