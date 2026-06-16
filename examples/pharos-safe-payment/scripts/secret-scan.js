import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const blockedPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:mnemonic|seed phrase)\b\s*[:=]/i,
  /\b(?:private[_-]?key|api[_-]?key|secret)\b\s*[:=]\s*['"][^'"]{12,}/i
];
const ignored = new Set(["node_modules", "dist", ".git"]);
const findings = [];

for (const filePath of walk(root)) {
  const text = readFileSync(filePath, "utf8");
  for (const pattern of blockedPatterns) {
    if (pattern.test(text)) findings.push(path.relative(root, filePath));
  }
}

if (findings.length > 0) {
  console.error(`Secret scan failed: ${[...new Set(findings)].join(", ")}`);
  process.exit(1);
}

console.log("Secret scan passed: no private keys, mnemonics, or raw secrets found.");

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(filePath);
      continue;
    }
    if (entry.isFile() && statSync(filePath).size < 1024 * 1024) yield filePath;
  }
}
