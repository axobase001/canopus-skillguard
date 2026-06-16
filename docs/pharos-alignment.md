# Pharos Alignment

Canopus SkillGuard is designed for the Skill-to-Agent path.

Phase 1 is a reusable Skill suite:

- Objective Skill
- Acceptance Skill
- Evidence Skill
- Verdict Skill

Phase 2 can compose those Skills into a full Agent that performs payments,
deployments, reporting, and evidence anchoring on Pharos.

## Why This Fits

Pharos emphasizes AI Agent activity, on-chain interactions, and Agent economy
workflows. Those workflows need a trust layer. If an Agent can trigger payment
or deployment actions, then completion cannot rely on natural-language
self-reporting.

Canopus SkillGuard supplies the missing gate:

```text
high-impact action -> require ObjectiveContract -> run AcceptanceMatrix -> hash EvidencePack -> return Verdict
```

## Conservative Demo Boundary

The current package only demonstrates mock/dry-run execution. It does not claim
that a real Pharos transaction was submitted.

This keeps Phase 1 focused on reusable Skills while leaving clean interfaces for
Phase 2 live-chain integration.
