# Security

Canopus SkillGuard is designed as a conservative Phase 1 Skill suite. The demo
does not require real private keys, real funds, or live chain execution.

## Safety Boundaries

- The Pharos payment workflow is a mock dry-run.
- No real private key, mnemonic, seed phrase, or funded account is required.
- The secret scan blocks private-key-like material before a `PASS` verdict.
- Acceptance checks fail closed: required checks have veto power.
- File paths are resolved inside the configured working directory.
- Evidence is hash-addressed locally before any Phase 2 chain anchoring.

## Pharos Phase 2 Readiness

The current `EvidencePack` hash can be anchored on Pharos in Phase 2, but this
repository does not claim a live Pharos deployment or transaction.

Suggested Phase 2 integration:

```solidity
event EvidenceAnchored(string runId, bytes32 evidenceHash, uint256 timestamp);
function storeEvidence(bytes32 evidenceHash, string calldata runId) external;
```

## Reporting

Please open a GitHub issue for security concerns. Do not include private keys,
tokens, or production secrets in reports.
