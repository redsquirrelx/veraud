import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification Test: test_unauthorized_import_of_lib_prisma_in_route_layer
 * 
 * Constraint: The Route layer is strictly restricted from importing @/lib/prisma 
 * under any circumstances, as per specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md.
 * 
 * Logic: Analyzes the source code of the target route handler for forbidden
 * import declarations of '@/lib/prisma'.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/daily-book/route.ts');
  const content = readFileSync(targetPath, 'utf-8');

  // Regex to detect import { ... } from "@/lib/prisma" or import ... from "@/lib/prisma"
  const forbiddenImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;

  const matches = content.match(forbiddenImportPattern);

  // Assertion: The violation is identified if the file contains the forbidden import.
  // The test PASSES only if no such import exists.
  expect(
    matches,
    `Violation: File ${targetPath} imports '@/lib/prisma', which is strictly prohibited in the Route layer.`
  ).toBeNull();
});
