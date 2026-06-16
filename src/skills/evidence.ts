import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { writeJson } from "../io.js";
import { resolveInside, toPosixRelative } from "../paths.js";
import type { EvidenceFile, EvidenceSkillInput, EvidenceSkillOutput } from "../schemas/evidence-pack.js";

export async function canopusBuildEvidencePack(input: EvidenceSkillInput): Promise<EvidenceSkillOutput> {
  const cwd = path.resolve(input.cwd);
  const runDir = resolveInside(cwd, `.runs/${input.run_id}`);
  const evidenceDir = resolveInside(cwd, `.runs/${input.run_id}/evidence`);
  const files: EvidenceFile[] = [];

  for (const filePath of [path.join(runDir, "trace.jsonl"), path.join(runDir, "acceptance.json"), ...(await listFiles(evidenceDir))]) {
    const bytes = await readFile(filePath);
    files.push({
      path: toPosixRelative(cwd, filePath),
      sha256: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
      bytes: bytes.byteLength
    });
  }

  const packBody = JSON.stringify(files.map((file) => [file.path, file.sha256, file.bytes]));
  const evidencePack = {
    run_id: input.run_id,
    files,
    sha256: `sha256:${createHash("sha256").update(packBody).digest("hex")}`,
    created_at: new Date().toISOString()
  };
  const evidencePackPath = path.join(runDir, "evidence-pack.json");
  await writeJson(evidencePackPath, evidencePack);
  return {
    evidence_pack: evidencePack,
    evidence_pack_path: toPosixRelative(cwd, evidencePackPath)
  };
}

async function listFiles(dir: string): Promise<string[]> {
  const output: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      output.push(...await listFiles(filePath));
      continue;
    }
    if ((await stat(filePath)).isFile()) output.push(filePath);
  }
  return output.sort();
}
