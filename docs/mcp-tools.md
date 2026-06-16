# MCP Tools

## `canopus_create_objective`

Input:

```json
{
  "task": "Deploy a safe payment agent on Pharos testnet and prove it can send a mock transaction.",
  "risk_level": "high",
  "mode": "onchain_agent"
}
```

Output: an `ObjectiveContract` with required success conditions.

## `canopus_run_acceptance`

Input:

```json
{
  "objective_path": "./objective.yaml",
  "acceptance_path": "./acceptance.yaml",
  "cwd": "./examples/pharos-safe-payment"
}
```

Output: blocking check status, confidence, failed checks, and evidence paths.

## `canopus_build_evidence_pack`

Input:

```json
{
  "run_id": "demo",
  "cwd": "./examples/pharos-safe-payment"
}
```

Output: an evidence file manifest and aggregate SHA-256 hash.

## `canopus_final_verdict`

Input:

```json
{
  "acceptance_result_path": ".runs/demo/acceptance.json",
  "evidence_pack_path": ".runs/demo/evidence-pack.json"
}
```

Output:

```json
{
  "verdict": "PASS",
  "reason": "All blocking checks passed and evidence pack is complete.",
  "allowed_next_action": "submit_or_execute"
}
```
