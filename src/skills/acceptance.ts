import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { readStructuredFile, writeJson } from "../io.js";
import { resolveInside, toPosixRelative } from "../paths.js";
import type { AcceptanceMatrix, AcceptanceSkillInput, AcceptanceSkillOutput, CheckResult } from "../schemas/acceptance-matrix.js";

export async function canopusRunAcceptance(input: AcceptanceSkillInput): Promise<AcceptanceSkillOutput> {
  const cwd = path.resolve(input.cwd);
  const runId = input.run_id ?? "demo";
  const runDir = resolveInside(cwd, `.runs/${runId}`);
  const evidenceDir = resolveInside(cwd, `.runs/${runId}/evidence`);
  await mkdir(evidenceDir, { recursive: true });

  await readStructuredFile(input.objective_path);
  const matrix = await readStructuredFile<AcceptanceMatrix>(input.acceptance_path);
  if (!Array.isArray(matrix.checks) || matrix.checks.length === 0) {
    throw new Error("AcceptanceMatrix must define at least one check");
  }

  const checks: CheckResult[] = [];
  for (const check of matrix.checks) {
    if (check.type === "command") {
      if (!check.command) throw new Error(`command check ${check.id} is missing command`);
      checks.push(await runCommandCheck({ cwd, evidenceDir, runId, id: check.id, required: check.required, command: check.command, evidencePath: materializeRunPath(check.evidence_path, runId) }));
      continue;
    }
    if (check.type === "artifact") {
      if (!check.path) throw new Error(`artifact check ${check.id} is missing path`);
      const targetPath = materializeRunPath(check.path, runId);
      if (!targetPath) throw new Error(`artifact check ${check.id} is missing path`);
      checks.push(await runArtifactCheck({ cwd, id: check.id, required: check.required, targetPath, evidencePath: materializeRunPath(check.evidence_path, runId) }));
      continue;
    }
    checks.push({ id: check.id, type: check.type, required: check.required, passed: false, error: `Unsupported check type: ${check.type}` });
  }

  const failedRequired = checks.filter((check) => check.required && !check.passed);
  const passedCount = checks.filter((check) => check.passed).length;
  const result: AcceptanceSkillOutput = {
    run_id: runId,
    blocking_checks_passed: failedRequired.length === 0,
    confidence: Number((passedCount / checks.length).toFixed(2)),
    checks,
    failed_checks: failedRequired.map((check) => check.id),
    acceptance_result_path: toPosixRelative(cwd, path.join(runDir, "acceptance.json"))
  };

  await writeJson(path.join(runDir, "acceptance.json"), result);
  await writeFile(path.join(runDir, "trace.jsonl"), `${JSON.stringify({ event: "acceptance_completed", result })}\n`, "utf8");
  return result;
}

function materializeRunPath(value: string | undefined, runId: string): string | undefined {
  return value?.replaceAll("{run_id}", runId).replaceAll("${run_id}", runId);
}

async function runCommandCheck(input: {
  cwd: string;
  evidenceDir: string;
  runId: string;
  id: string;
  required: boolean;
  command: string;
  evidencePath?: string;
}): Promise<CheckResult> {
  const evidenceFile = input.evidencePath ? resolveInside(input.cwd, input.evidencePath) : path.join(input.evidenceDir, `${input.id}.log`);
  await mkdir(path.dirname(evidenceFile), { recursive: true });
  const result = await spawnShell(input.command, input.cwd, {
    CANOPUS_RUN_ID: input.runId,
    CANOPUS_EVIDENCE_DIR: input.evidenceDir
  });
  const log = [
    `$ ${input.command}`,
    `exit_code=${result.exitCode}`,
    "",
    "stdout:",
    result.stdout.trimEnd(),
    "",
    "stderr:",
    result.stderr.trimEnd(),
    ""
  ].join("\n");
  await writeFile(evidenceFile, log, "utf8");
  return {
    id: input.id,
    type: "command",
    required: input.required,
    passed: result.exitCode === 0,
    evidence_path: toPosixRelative(input.cwd, evidenceFile),
    exit_code: result.exitCode,
    error: result.exitCode === 0 ? undefined : `Command failed with exit code ${result.exitCode}`
  };
}

async function runArtifactCheck(input: {
  cwd: string;
  id: string;
  required: boolean;
  targetPath: string;
  evidencePath?: string;
}): Promise<CheckResult> {
  const target = resolveInside(input.cwd, input.targetPath);
  try {
    await access(target);
    return {
      id: input.id,
      type: "artifact",
      required: input.required,
      passed: true,
      evidence_path: input.evidencePath ?? toPosixRelative(input.cwd, target)
    };
  } catch {
    return {
      id: input.id,
      type: "artifact",
      required: input.required,
      passed: false,
      evidence_path: input.evidencePath ?? toPosixRelative(input.cwd, target),
      error: `Missing artifact: ${input.targetPath}`
    };
  }
}

function spawnShell(command: string, cwd: string, extraEnv: NodeJS.ProcessEnv): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      env: { ...process.env, ...extraEnv },
      windowsHide: true
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });
    child.on("close", (code) => {
      resolve({ exitCode: code ?? 1, stdout, stderr });
    });
  });
}
