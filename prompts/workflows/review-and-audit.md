# Adversarial Review and Closed-Set Audit

Run when reviewing a diff, branch, pull request, or specification adversarially, or when running a structured read-only audit across a catalog of files. Make zero file mutations during this workflow.

## Step 1: Establish Scope and Baseline

1. Read the full diff, target files, governing specification, and direct callers or downstream readers before forming any judgment.
2. For closed-set audits (link graphs, schemas, taxonomies, or directory hygiene sweeps), read the exact allowed vocabulary, naming rules, and exclusion list first.
3. Done when: every in-scope file and contract has been inspected directly (or any unreadable path is logged verbatim).

## Step 2: Adversarial Defect Hunt

Inspect the change for concrete, high-impact defects rather than stylistic preferences:

- **Correctness and edge cases:** Off-by-one boundaries, zero/empty/unset inputs, clock or rollover boundaries (`reset == now`), error propagation, and partial-failure handling.
- **Fail-open and trust boundaries:** Missing authorization checks, unsafe defaults on parse/network error, input-injection paths, secret exposure, and bypassed validation.
- **Downstream compatibility:** Broken callers, schema drift, changed exit codes, or un-updated sibling implementations across runtimes.
- **Test authenticity:** Verify tests execute the actual changed production path and would fail if the fix were reverted; flag duplicated logic or mocks that hide real failures.
- **Closed-set and acyclic hygiene (for catalog/link audits):** Flag values outside the allowed set, broken references, self-links, and bidirectional or multi-hop cycles (`A -> B -> A`), while preserving already-correct entries untouched.

## Step 3: Report Real Defects Only

1. List only verified defects, ordered by severity (`High`, `Medium`, `Low`), each with:
   - Exact `path:line` citation and concise verbatim quote.
   - Concrete failure scenario and downstream impact.
   - Minimal remediation direction.
2. When no genuine defects exist, state `no defects` explicitly and stop; avoid inventing nitpicks to look thorough.
3. For batch audits, output the exact requested schema and tally rows, note any unreadable paths explicitly, and separate verified proof from `judgment`.
4. Done when: every finding is backed by `path:line` proof and zero unverified speculation remains.

## Step 4: Re-Verify Reworked Rounds

1. After fixes are applied for a prior review round, inspect the new diff with fresh skepticism.
2. Verify each prior finding has a matching regression test and check specifically for newly introduced rollover, boundary, or regression bugs before clearing the review.
