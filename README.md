# Canopus SkillGuard

**Reusable Evidence-Gated Completion Skills for Pharos AI Agents**

![Canopus SkillGuard logo](assets/canopus-skillguard-logo.png)

Canopus SkillGuard is a reusable Skill suite that gives Pharos AI Agents
evidence-gated completion checks before high-impact on-chain actions.

Before an AI Agent spends, deploys, or transacts on-chain, Canopus SkillGuard
forces it to prove completion with evidence.

## Problem

AI Agents can claim they completed a task, but on-chain actions require stronger
guarantees. A false completion can trigger payments, deployments, or transactions
without adequate verification.

## Solution

Canopus SkillGuard converts user intent into an `ObjectiveContract`, runs an
`AcceptanceMatrix`, collects an `EvidencePack`, and returns a machine-readable
`Verdict`.

The Phase 1 package is intentionally small. It is not the full TomorrowEdge
runtime. It cuts out the reusable Canopus completion-verification layer as a
Skill suite that any MCP-compatible Agent can call.

## Skills

| Skill | MCP tool | Purpose |
| --- | --- | --- |
| Objective Skill | `canopus_create_objective` | Turns a user task into a structured `ObjectiveContract`. |
| Acceptance Skill | `canopus_run_acceptance` | Runs blocking checks such as dry-runs, tests, secret scans, and artifact gates. |
| Evidence Skill | `canopus_build_evidence_pack` | Hashes logs, traces, acceptance output, and artifacts into an `EvidencePack`. |
| Verdict Skill | `canopus_final_verdict` | Returns `PASS` or `FAIL` and decides whether the Agent may continue. |

## Why Pharos

Pharos is building an AI Agent economy where agents can pay, transact, and
interact on-chain. Canopus SkillGuard adds a reusable trust and completion layer
for that economy: agents do not get to self-attest completion before high-impact
actions.

The demo uses a mock Pharos payment dry-run plus a placeholder testnet profile.
It avoids real funds, real private keys, and fake transaction screenshots. A
Phase 2 Agent can anchor the evidence hash to Pharos once live chain execution
is integrated.

## Quick Start

```bash
cd packages/canopus-skillguard
npm install
npm run build
npm run demo
npm test
```

Demo output includes:

```text
ObjectiveContract created: pharos_safe_payment
AcceptanceMatrix passed: true
EvidencePack created: .runs/demo/evidence-pack.json
Evidence hash: sha256:...
Final Verdict: PASS
```

## MCP Server

Build the package, then run the stdio MCP server:

```bash
npm run build
npx canopus-skillguard-mcp
```

Available tools:

```text
canopus_create_objective
canopus_run_acceptance
canopus_build_evidence_pack
canopus_final_verdict
```

## Demo Workflow

The included example is `examples/pharos-safe-payment`.

1. Create an `ObjectiveContract` for a safe Pharos payment agent.
2. Run an `AcceptanceMatrix` with a mock payment dry-run, secret scan, and receipt artifact check.
3. Build an `EvidencePack` from `trace.jsonl`, `acceptance.json`, logs, and receipt artifacts.
4. Generate a final `Verdict`.

The result is a local, reproducible proof packet for an Agent workflow before it
is allowed to submit, execute, or proceed to live on-chain actions.

## Phase 2 Plan

In Agent Arena, Canopus SkillGuard can be composed into a full Pharos Agent:

- The Agent receives a user task.
- It composes payment, deployment, and reporting Skills.
- It runs acceptance before the chain action.
- It anchors the evidence hash on Pharos.
- It produces a verifiable task receipt for the user.

Optional Phase 2 contract:

```solidity
event EvidenceAnchored(string runId, bytes32 evidenceHash, uint256 timestamp);
function storeEvidence(bytes32 evidenceHash, string calldata runId) external;
```

## Boundaries

This Phase 1 submission does not claim a live Pharos deployment or real payment.
It provides reusable Skill modules and a local verified on-chain Agent workflow
demo that is ready to be connected to live Pharos actions in Phase 2.
