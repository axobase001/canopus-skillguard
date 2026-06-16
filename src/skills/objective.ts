import type { ObjectiveSkillInput, ObjectiveSkillOutput, SuccessCondition } from "../schemas/objective-contract.js";

export function canopusCreateObjective(input: ObjectiveSkillInput): ObjectiveSkillOutput {
  if (!input.task?.trim()) throw new Error("task is required");

  const conditions: SuccessCondition[] = [
    {
      id: "payment_dry_run_passed",
      type: "command",
      required: true,
      description: "The Pharos payment or deployment action must pass a local dry-run before any chain action."
    },
    {
      id: "no_secret_leak",
      type: "command",
      required: true,
      description: "The workflow must not expose private keys, mnemonics, API tokens, or raw secrets."
    },
    {
      id: "evidence_collected",
      type: "evidence",
      required: true,
      description: "The run must produce logs, acceptance results, and an evidence hash."
    }
  ];

  return {
    objective: {
      id: input.id ?? "pharos_safe_payment",
      title: input.title ?? "Verified Pharos Payment Agent",
      task: input.task.trim(),
      risk_level: input.risk_level ?? "high",
      mode: input.mode ?? "onchain_agent",
      target_state: {
        success_conditions: conditions
      },
      constraints: [
        "Do not use real private keys or real funds in the Phase 1 demo.",
        "Do not claim a live Pharos deployment unless a real transaction receipt is supplied.",
        "Blocking checks must veto the final verdict when they fail.",
        "Evidence artifacts must be hashable and reproducible from the local run."
      ],
      created_at: new Date().toISOString()
    }
  };
}
