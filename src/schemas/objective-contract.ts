export type CanopusRiskLevel = "low" | "medium" | "high";

export type CanopusMode = "onchain_agent" | "deployment_agent" | "payment_agent" | "general_agent";

export type SuccessConditionType = "command" | "evidence" | "artifact" | "policy";

export type SuccessCondition = {
  id: string;
  type: SuccessConditionType;
  required: boolean;
  description: string;
};

export type ObjectiveContract = {
  id: string;
  title: string;
  task: string;
  risk_level: CanopusRiskLevel;
  mode: CanopusMode;
  target_state: {
    success_conditions: SuccessCondition[];
  };
  constraints: string[];
  created_at: string;
};

export type ObjectiveSkillInput = {
  task: string;
  risk_level?: CanopusRiskLevel;
  mode?: CanopusMode;
  id?: string;
  title?: string;
};

export type ObjectiveSkillOutput = {
  objective: ObjectiveContract;
};
