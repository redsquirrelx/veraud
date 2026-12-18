import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary: The Route layer is prohibited 
 * from importing @/lib/prisma.
 * 
 * Constraint Source: specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md
 * Constraint: "No importar @/lib/prisma bajo ninguna circunstancia."
 * 
 * Strategy: Analyze the source code of the identified Route layer file 
 * (app/api/accounting/dashboard/route.ts) to detect any line containing an 
 * import statement targeting the forbidden prisma library path.
 */

it('test_prohibited_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  // Ensure file exists to avoid vacuous success
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // Regex to detect: import { ... } from "@/lib/prisma";
  // This captures direct usage of the forbidden dependency.
  const forbiddenImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["'];?/;

  const hasViolation = forbiddenImportPattern.test(content);

  // The assertion fails if the forbidden import exists.
  // A compliant implementation must remove this line entirely.
  expect(hasViolation, `Violation: Route layer (app/api/accounting/dashboard/route.ts) imports @/lib/prisma`).toBe(false);
});
