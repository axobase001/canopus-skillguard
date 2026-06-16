export type FinalVerdict = {
  verdict: "PASS" | "FAIL";
  reason: string;
  allowed_next_action: "submit_or_execute" | "block_and_remediate";
  evidence_hash?: string;
  failed_checks: string[];
};

export type VerdictSkillInput = {
  acceptance_result_path: string;
  evidence_pack_path: string;
};

export type VerdictSkillOutput = FinalVerdict;
