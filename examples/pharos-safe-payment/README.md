# Verified On-chain Agent Workflow

This example demonstrates Canopus SkillGuard as a Phase 1 Pharos Skill suite.
It does not move funds or claim a live chain transaction. The workflow runs a
mock Pharos payment dry-run, checks for leaked secrets, collects local evidence,
and returns a machine-readable verdict.

Run it from the package root:

```bash
npm run build
npm run demo
```

Expected result:

```text
ObjectiveContract created: pharos_safe_payment
AcceptanceMatrix passed: true
EvidencePack created: .runs/demo/evidence-pack.json
Final Verdict: PASS
```
