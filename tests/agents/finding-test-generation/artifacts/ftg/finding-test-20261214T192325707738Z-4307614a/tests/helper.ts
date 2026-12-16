// TS helper shared by verification modules.
const fs = require('node:fs');
const path = require('node:path');

export function repoRoot() {
  return path.resolve(process.env.TALLERCITO_REPO_ROOT ?? '.');
}

export function readText(relative: string): string {
  return fs.readFileSync(path.join(repoRoot(), relative), 'utf8');
}

export function classNames(relative: string): string[] {
  const source = readText(relative);
  const stripped = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const names: string[] = [];
  const pattern = /(?:^|\n)\s*(?:export\s+(?:default\s+)?)?(?:abstract\s+)?class\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
  for (const match of stripped.matchAll(pattern)) names.push(match[1]);
  return names;
}
