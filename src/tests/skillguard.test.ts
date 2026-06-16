import assert from "node:assert/strict";
import { mkdtemp, mkdir, cp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { canopusCreateObjective, canopusRunAcceptance, canopusBuildEvidencePack, canopusFinalVerdict } from "../index.js";
import { writeYaml } from "../io.js";

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("creates a complete PASS verdict for the Pharos safe-payment demo", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "canopus-skillguard-"));
  const fixture = path.join(tempRoot, "pharos-safe-payment");
  await cp(path.join(sourceRoot, "examples/pharos-safe-payment"), fixture, { recursive: true });
  await rm(path.join(fixture, ".runs"), { recursive: true, force: true });

  const objective = canopusCreateObjective({
    task: "Prove a Pharos payment agent can complete a mock dry-run safely.",
    risk_level: "high",
    mode: "onchain_agent"
  });
  await writeYaml(path.join(fixture, "objective.yaml"), objective);

  const acceptance = await canopusRunAcceptance({
    objective_path: path.join(fixture, "objective.yaml"),
    acceptance_path: path.join(fixture, "acceptance.yaml"),
    cwd: fixture,
    run_id: "test"
  });
  assert.equal(acceptance.blocking_checks_passed, true);
  assert.deepEqual(acceptance.failed_checks, []);

  const evidence = await canopusBuildEvidencePack({ run_id: "test", cwd: fixture });
  assert.match(evidence.evidence_pack.sha256, /^sha256:/);
  assert.ok(evidence.evidence_pack.files.length >= 3);

  const verdict = await canopusFinalVerdict({
    acceptance_result_path: path.join(fixture, acceptance.acceptance_result_path),
    evidence_pack_path: path.join(fixture, evidence.evidence_pack_path)
  });
  assert.equal(verdict.verdict, "PASS");
  assert.equal(verdict.allowed_next_action, "submit_or_execute");
});

test("fails closed when a blocking command fails", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "canopus-skillguard-fail-"));
  await mkdir(tempRoot, { recursive: true });
  const objective = canopusCreateObjective({ task: "Fail safely.", risk_level: "high", mode: "onchain_agent" });
  await writeYaml(path.join(tempRoot, "objective.yaml"), objective);
  await writeYaml(path.join(tempRoot, "acceptance.yaml"), {
    id: "failing",
    checks: [
      {
        id: "dry_run_failed",
        type: "command",
        required: true,
        command: "node -e \"process.exit(7)\""
      }
    ]
  });

  const acceptance = await canopusRunAcceptance({
    objective_path: path.join(tempRoot, "objective.yaml"),
    acceptance_path: path.join(tempRoot, "acceptance.yaml"),
    cwd: tempRoot,
    run_id: "fail"
  });

  assert.equal(acceptance.blocking_checks_passed, false);
  assert.deepEqual(acceptance.failed_checks, ["dry_run_failed"]);
});
