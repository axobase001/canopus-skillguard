import { readStructuredFile } from "../io.js";
import type { AcceptanceResult } from "../schemas/acceptance-matrix.js";
import type { EvidencePack } from "../schemas/evidence-pack.js";
import type { VerdictSkillInput, VerdictSkillOutput } from "../schemas/verdict.js";

export async function canopusFinalVerdict(input: VerdictSkillInput): Promise<VerdictSkillOutput> {
  const acceptance = await readStructuredFile<AcceptanceResult>(input.acceptance_result_path);
  const evidencePack = await readStructuredFile<EvidencePack>(input.evidence_pack_path);
  const hasEvidence = Array.isArray(evidencePack.files) && evidencePack.files.length >= 3 && Boolean(evidencePack.sha256);

  if (acceptance.blocking_checks_passed && hasEvidence) {
    return {
      verdict: "PASS",
      reason: "All blocking checks passed and evidence pack is complete.",
      allowed_next_action: "submit_or_execute",
      evidence_hash: evidencePack.sha256,
      failed_checks: []
    };
  }

  return {
    verdict: "FAIL",
    reason: acceptance.blocking_checks_passed ? "Evidence pack is incomplete." : "One or more blocking checks failed.",
    allowed_next_action: "block_and_remediate",
    evidence_hash: evidencePack.sha256,
    failed_checks: acceptance.failed_checks
  };
}
