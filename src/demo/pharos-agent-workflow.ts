#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canopusCreateObjective, canopusRunAcceptance, canopusBuildEvidencePack, canopusFinalVerdict } from "../index.js";
import { writeYaml } from "../io.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const exampleCwd = path.join(packageRoot, "examples/pharos-safe-payment");
const objectivePath = path.join(exampleCwd, ".runs/demo/objective.yaml");
const acceptancePath = path.join(exampleCwd, "acceptance.yaml");

const objective = canopusCreateObjective({
  task: "Deploy a safe payment agent on Pharos testnet and prove it can send a mock transaction.",
  risk_level: "high",
  mode: "onchain_agent"
});

await writeYaml(objectivePath, objective);
console.log("ObjectiveContract created:", objective.objective.id);

const acceptance = await canopusRunAcceptance({
  objective_path: objectivePath,
  acceptance_path: acceptancePath,
  cwd: exampleCwd,
  run_id: "demo"
});
console.log("AcceptanceMatrix passed:", acceptance.blocking_checks_passed);

const evidence = await canopusBuildEvidencePack({
  run_id: "demo",
  cwd: exampleCwd
});
console.log("EvidencePack created:", evidence.evidence_pack_path);
console.log("Evidence hash:", evidence.evidence_pack.sha256);

const verdict = await canopusFinalVerdict({
  acceptance_result_path: path.join(exampleCwd, acceptance.acceptance_result_path),
  evidence_pack_path: path.join(exampleCwd, evidence.evidence_pack_path)
});
console.log(`Final Verdict: ${verdict.verdict}`);
console.log(verdict.reason);
