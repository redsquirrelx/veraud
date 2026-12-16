/**
 * Verification verification-011 — Prohibited import of @/lib/prisma in Route layer.
 *
 * The Route layer is prohibited from importing @/lib/prisma or executing queries. | The Route layer is strictly restricted from importing @/lib/prisma under any circumstances.
 *
 * Components: app/api/accounting/dashboard/route.ts, lib/prisma.ts
 * Documentary claims: document_claim_40bb9bdf6e7c3c3d0309ae9e85baa4db0d5ba64803167387427b408bf72ff72b, document_claim_8522a8c4611ff591c3d9bde5fa92e954ef1d06bd290e708f2076175e19e3db13
 * Scope: All Python files under app/api; the layer is scanned, not only the cited file.
 */
import { expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SCOPE = "app/api";
const FORBIDDEN_ROOTS = ["lib/prisma.ts"];
const ALLOWED_EXCEPTIONS = [];

function walk(directory: string): string[] {
  const root = path.resolve(process.env.TALLERCITO_REPO_ROOT ?? '.');
  const out: string[] = [];
  for (const entry of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
    const relative = path.join(directory, entry.name).replace(/\\/g, '/');
    if (entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.')) out.push(...walk(relative));
    else if (/\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(entry.name)) out.push(relative);
  }
  return out;
}

it("test_prohibited_import_of_lib_prisma_in_route_layer", () => {
  const modules = walk(SCOPE);
  const offenders: string[] = [];
  for (const relative of modules) {
    const source = fs.readFileSync(path.join(path.resolve(process.env.TALLERCITO_REPO_ROOT ?? '.'), relative), 'utf8');
    const imports = [...source.matchAll(/(?:import|require)\s*\(?\s*['"{]([^'"]+)['"]/g)].map((match) => match[1]);
    for (const specifier of imports) {
      const normalized = specifier.replace(/\\/g, '/');
      if (ALLOWED_EXCEPTIONS.some((exception) => normalized.startsWith(exception ?? ''))) continue;
      if (FORBIDDEN_ROOTS.some((root) => normalized.startsWith(root) || normalized === root)) {
        offenders.push(`${relative} imports ${specifier}`);
      }
    }
  }
  expect(offenders, offenders.join("\n") || "no forbidden imports found").toEqual([]);
});
