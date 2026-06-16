import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const evidenceDir = process.env.CANOPUS_EVIDENCE_DIR ?? path.join(process.cwd(), ".runs/demo/evidence");
mkdirSync(evidenceDir, { recursive: true });

const payload = {
  network: "pharos-testnet-placeholder",
  mode: "mock-dry-run",
  from: "agent:demo-safe-sender",
  to: "agent:demo-safe-recipient",
  amount: "0.00",
  asset: "PHAROS_TEST_TOKEN",
  real_funds_used: false,
  private_key_used: false,
  dry_run_hash: ""
};
payload.dry_run_hash = `sha256:${createHash("sha256").update(JSON.stringify(payload)).digest("hex")}`;

writeFileSync(path.join(evidenceDir, "mock-payment-receipt.json"), `${JSON.stringify(payload, null, 2)}\n`);
console.log("Mock Pharos payment dry-run completed.");
console.log(`receipt_hash=${payload.dry_run_hash}`);
