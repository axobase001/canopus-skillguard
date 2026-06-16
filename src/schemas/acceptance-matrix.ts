export type AcceptanceCheckType = "command" | "artifact";

export type AcceptanceCheck = {
  id: string;
  type: AcceptanceCheckType;
  required: boolean;
  command?: string;
  path?: string;
  evidence_path?: string;
  description?: string;
};

export type AcceptanceMatrix = {
  id: string;
  run_id?: string;
  checks: AcceptanceCheck[];
};

export type CheckResult = {
  id: string;
  type: AcceptanceCheckType;
  required: boolean;
  passed: boolean;
  evidence_path?: string;
  exit_code?: number;
  error?: string;
};

export type AcceptanceResult = {
  run_id: string;
  blocking_checks_passed: boolean;
  confidence: number;
  checks: CheckResult[];
  failed_checks: string[];
  acceptance_result_path: string;
};

export type AcceptanceSkillInput = {
  objective_path: string;
  acceptance_path: string;
  cwd: string;
  run_id?: string;
};

export type AcceptanceSkillOutput = AcceptanceResult;
