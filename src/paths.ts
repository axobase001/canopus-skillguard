import path from "node:path";

export function resolveInside(base: string, target: string): string {
  const root = path.resolve(base);
  const resolved = path.resolve(root, target);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Refusing path outside cwd: ${target}`);
  }
  return resolved;
}

export function toPosixRelative(base: string, target: string): string {
  return path.relative(base, target).split(path.sep).join("/");
}
