export type EvidenceFile = {
  path: string;
  sha256: string;
  bytes: number;
};

export type EvidencePack = {
  run_id: string;
  files: EvidenceFile[];
  sha256: string;
  created_at: string;
};

export type EvidenceSkillInput = {
  run_id: string;
  cwd: string;
};

export type EvidenceSkillOutput = {
  evidence_pack: EvidencePack;
  evidence_pack_path: string;
};
