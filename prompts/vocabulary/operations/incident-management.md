# Incident Management

## Incident Declaration

- Early declaration against pre-agreed criteria (declare on doubt; standing down costs less than a late start)
- Severity tiers (ranked by customer impact, not by cause or repair effort)
- Round-up severity rule (when two tiers seem to fit, take the higher one and settle it after the incident)
- Major-incident threshold (the tier at which full command roles activate)

## On-Call Paging

- Primary and secondary on-call rotations
- Follow-the-sun coverage (sites in distant time zones hand over so that nobody works nights)
- Escalation policies (a page nobody acknowledges passes to the next responder after a set time)
- Page vs. ticket routing (needs a person now vs. can wait for working hours)
- New-alert probation (an alert runs without paging until it proves useful)
- On-call shift handoff (open problems and recent changes passed to the next responder)

## Command Structure

- Incident Command System / ICS
- Incident Commander (directs the response, holds every role not yet delegated, and hands off repairs first)
- Operations lead (heads the only group that changes the system during the incident)
- Communications lead with customer and internal liaisons
- Scribe (records decisions, actions, and times as they happen)
- Unity of command (each responder takes direction from one person)
- Manageable span of control (about five direct reports per lead before the group splits)
- Unified Command (organizations with separate authority agree on one set of objectives)
- Explicit transfer of command (briefing given, role accepted aloud, and everyone told)

## Response Coordination

- Mitigation-first triage over root-cause-first debugging
- Generic mitigations (rollback, traffic drain, or added capacity that works before the cause is known)
- Operational runbooks
- War room / dedicated incident channel
- Live incident state document (one shared page with impact, roles, actions, and temporary changes to undo)
- Status update cadence (each update states the impact, what is known, and when the next one comes)
- Independently hosted status page (stays reachable while the product is down)

## Post-Incident Learning

- Blameless postmortems (contributing factors over human-error blame)
- Hindsight bias and counterfactual reasoning ("should have" hides why an action made sense at the time)
- Near-miss reviews
- Single-owner action items with verifiable end states
- Action-item closure rate and repeat-incident rate

## Response Readiness

- GameDays (planned failure exercises that test people, tools, and procedures together)
- Wheel of Misfortune (a past incident role-played so that responders practice diagnosis)
- Mean Time to Detect / MTTD and Mean Time to Mitigate / MTTM
- Pager load (paging incidents per responder per shift, including those outside working hours)
- On-call burnout signals (sleep interruptions, uneven load, and missed recovery time)
