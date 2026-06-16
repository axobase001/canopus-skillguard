# Demo Video Checklist

Target length: 60 to 180 seconds.

## Must Show

- Project name: Canopus SkillGuard.
- One-line value: evidence-gated completion Skills for Pharos AI Agents.
- The four-tool cascade:
  - `canopus_create_objective`
  - `canopus_run_acceptance`
  - `canopus_build_evidence_pack`
  - `canopus_final_verdict`
- Local command:

```bash
npm run demo
```

- Output lines:

```text
ObjectiveContract created: pharos_safe_payment
AcceptanceMatrix passed: true
EvidencePack created: .runs/demo/evidence-pack.json
Final Verdict: PASS
```

## Say Clearly

- This is a Phase 1 reusable Skill suite.
- The demo is a mock Pharos payment dry-run.
- It does not use real funds or real private keys.
- Phase 2 can anchor the evidence hash on Pharos.

## Avoid

- Do not claim live Pharos deployment unless there is a real transaction receipt.
- Do not show fake wallet screenshots.
- Do not paste private keys or tokens.
- Do not present TomorrowEdge as the submission; submit Canopus SkillGuard.
