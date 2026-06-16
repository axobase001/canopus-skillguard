# 3-Minute Demo Script

## 0:00 - 0:20 Problem

AI Agents are becoming on-chain actors. They can pay, deploy, and transact. But
how do we know they actually completed the task before allowing the next action?

On-chain execution needs stronger proof than an Agent saying, "I finished."

## 0:20 - 0:50 Solution

Canopus SkillGuard adds evidence-gated completion Skills for Pharos Agents.

It turns the task into an `ObjectiveContract`, runs an `AcceptanceMatrix`,
collects an `EvidencePack`, and returns a final `Verdict`.

## 0:50 - 1:40 Live Demo

Run:

```bash
npm run demo
```

Show the four-step cascade:

```text
ObjectiveContract created
AcceptanceMatrix passed
EvidencePack created
Final Verdict: PASS
Evidence hash: sha256:...
```

Explain that the demo runs a mock Pharos payment dry-run, a secret scan, and a
receipt artifact check. No real funds or private keys are used.

## 1:40 - 2:20 Pharos Alignment

This Skill suite can be called by any Agent before payments, deployments, or
on-chain interactions.

The key idea is simple: before an AI Agent spends, deploys, or transacts
on-chain, it must prove task completion with evidence.

## 2:20 - 3:00 Phase 2

In Agent Arena, Canopus SkillGuard can be composed with Pharos payment and
deployment Skills.

The Agent can anchor the evidence hash on Pharos and return a verifiable task
receipt to the user.
