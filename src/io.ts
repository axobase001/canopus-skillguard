import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

export async function readStructuredFile<T>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, "utf8");
  if (filePath.endsWith(".json")) return JSON.parse(raw) as T;
  return YAML.parse(raw) as T;
}

export async function writeJson(filePath: string, value: unknown): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function writeYaml(filePath: string, value: unknown): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, YAML.stringify(value), "utf8");
}
