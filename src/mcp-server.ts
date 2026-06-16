#!/usr/bin/env node
import { canopusCreateObjective, canopusRunAcceptance, canopusBuildEvidencePack, canopusFinalVerdict } from "./index.js";

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: string | number;
  method: string;
  params?: Record<string, unknown>;
};

const tools = [
  {
    name: "canopus_create_objective",
    description: "Convert a user task into a structured ObjectiveContract for an evidence-gated Pharos Agent workflow.",
    inputSchema: {
      type: "object",
      required: ["task"],
      properties: {
        task: { type: "string" },
        risk_level: { type: "string", enum: ["low", "medium", "high"] },
        mode: { type: "string", enum: ["onchain_agent", "deployment_agent", "payment_agent", "general_agent"] },
        id: { type: "string" },
        title: { type: "string" }
      }
    }
  },
  {
    name: "canopus_run_acceptance",
    description: "Run an AcceptanceMatrix, including command checks, secret scans, dry-runs, and artifact gates.",
    inputSchema: {
      type: "object",
      required: ["objective_path", "acceptance_path", "cwd"],
      properties: {
        objective_path: { type: "string" },
        acceptance_path: { type: "string" },
        cwd: { type: "string" },
        run_id: { type: "string" }
      }
    }
  },
  {
    name: "canopus_build_evidence_pack",
    description: "Collect logs, acceptance output, trace files, and hashes into an EvidencePack.",
    inputSchema: {
      type: "object",
      required: ["run_id", "cwd"],
      properties: {
        run_id: { type: "string" },
        cwd: { type: "string" }
      }
    }
  },
  {
    name: "canopus_final_verdict",
    description: "Return PASS or FAIL based on blocking acceptance checks and evidence completeness.",
    inputSchema: {
      type: "object",
      required: ["acceptance_result_path", "evidence_pack_path"],
      properties: {
        acceptance_result_path: { type: "string" },
        evidence_pack_path: { type: "string" }
      }
    }
  }
];

let buffer = Buffer.alloc(0);
process.stdin.on("data", (chunk: Buffer) => {
  buffer = Buffer.concat([buffer, chunk]);
  void drainFrames();
});

async function drainFrames(): Promise<void> {
  while (true) {
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd < 0) return;
    const header = buffer.subarray(0, headerEnd).toString("utf8");
    const match = /Content-Length:\s*(\d+)/i.exec(header);
    if (!match) throw new Error("Missing Content-Length header");
    const length = Number(match[1]);
    const frameStart = headerEnd + 4;
    const frameEnd = frameStart + length;
    if (buffer.length < frameEnd) return;
    const body = buffer.subarray(frameStart, frameEnd).toString("utf8");
    buffer = buffer.subarray(frameEnd);
    await handleMessage(JSON.parse(body) as JsonRpcRequest);
  }
}

async function handleMessage(request: JsonRpcRequest): Promise<void> {
  if (request.method.startsWith("notifications/")) return;
  try {
    if (request.method === "initialize") {
      send({
        jsonrpc: "2.0",
        id: request.id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "canopus-skillguard", version: "0.1.0" }
        }
      });
      return;
    }
    if (request.method === "tools/list") {
      send({ jsonrpc: "2.0", id: request.id, result: { tools } });
      return;
    }
    if (request.method === "tools/call") {
      const params = request.params as { name?: string; arguments?: Record<string, unknown> } | undefined;
      const result = await callTool(params?.name, params?.arguments ?? {});
      send({
        jsonrpc: "2.0",
        id: request.id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          structuredContent: result
        }
      });
      return;
    }
    sendError(request.id, -32601, `Unknown method: ${request.method}`);
  } catch (error) {
    sendError(request.id, -32000, error instanceof Error ? error.message : String(error));
  }
}

async function callTool(name: string | undefined, args: Record<string, unknown>): Promise<unknown> {
  switch (name) {
    case "canopus_create_objective":
      return canopusCreateObjective(args as Parameters<typeof canopusCreateObjective>[0]);
    case "canopus_run_acceptance":
      return canopusRunAcceptance(args as Parameters<typeof canopusRunAcceptance>[0]);
    case "canopus_build_evidence_pack":
      return canopusBuildEvidencePack(args as Parameters<typeof canopusBuildEvidencePack>[0]);
    case "canopus_final_verdict":
      return canopusFinalVerdict(args as Parameters<typeof canopusFinalVerdict>[0]);
    default:
      throw new Error(`Unknown tool: ${name ?? "<missing>"}`);
  }
}

function sendError(id: JsonRpcRequest["id"], code: number, message: string): void {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

function send(payload: unknown): void {
  const body = JSON.stringify(payload);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(body, "utf8")}\r\n\r\n${body}`);
}
