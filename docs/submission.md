# Canopus SkillGuard

## Tagline

Reusable Evidence-Gated Completion Skills for Pharos AI Agents

## Short Description

Canopus SkillGuard is a reusable Skill suite that helps AI Agents prove task
completion before high-impact on-chain actions. It converts user intent into
structured objectives, runs acceptance checks, collects evidence, and returns a
machine-readable verdict.

## Problem

AI Agents are becoming on-chain actors. They can pay, deploy, report, and
transact. But an Agent's self-claimed completion is not enough when the next
step can spend funds, deploy contracts, or trigger irreversible chain actions.

Without an evidence gate, a false completion can become an unsafe transaction.

## Solution

Canopus SkillGuard adds four reusable Skills:

- `canopus-objective-skill`
- `canopus-acceptance-skill`
- `canopus-evidence-skill`
- `canopus-verdict-skill`

Together they implement a simple cascade:

```text
ObjectiveContract -> AcceptanceMatrix -> EvidencePack -> Verdict
```

An Agent must satisfy the target state, pass blocking checks, produce evidence,
and receive a `PASS` verdict before it is allowed to continue to a high-impact
action.

## Architecture

The package exposes four MCP tools:

| MCP tool | Output |
| --- | --- |
| `canopus_create_objective` | Structured `ObjectiveContract` |
| `canopus_run_acceptance` | Blocking-check result with per-check evidence paths |
| `canopus_build_evidence_pack` | Hash-addressed `EvidencePack` |
| `canopus_final_verdict` | Machine-readable `PASS` or `FAIL` |

The Phase 1 demo uses a mock Pharos payment dry-run, a secret scan, an artifact
gate, and a local evidence hash. It deliberately avoids real funds and real
private keys.

## Pharos Alignment

Pharos is building the AI Agent economy. In that economy, Agents need a reusable
completion-verification layer before payments, deployments, or on-chain
interactions.

Canopus SkillGuard is designed as that layer. It is not another wallet Skill or
content generation Skill. It is a verification suite that can sit before any
high-impact Skill.

## Demo

Run:

```bash
npm install
npm run build
npm run demo
npm test
```

Expected demo output includes:

```text
ObjectiveContract created: pharos_safe_payment
AcceptanceMatrix passed: true
EvidencePack created: .runs/demo/evidence-pack.json
Evidence hash: sha256:...
Final Verdict: PASS
```

## Phase 2 Plan

In Agent Arena, Canopus SkillGuard can be embedded into a full Pharos Agent:

- The Agent receives a payment, deployment, or report task.
- It creates an `ObjectiveContract`.
- It composes payment/deployment/reporting Skills.
- It runs `AcceptanceMatrix` before the chain action.
- It anchors the `EvidencePack` hash on Pharos.
- It returns a verifiable task receipt.

This creates a path from reusable Phase 1 Skills to a full Phase 2 Agent.

## Current Boundaries

- The current demo is a mock/dry-run workflow.
- It does not claim a live Pharos transaction.
- It does not require real private keys or real assets.
- The optional evidence anchoring contract is reserved for Phase 2.
