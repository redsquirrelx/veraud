import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { process } from 'node:process';

/**
 * Verification Test: test_unauthorized_import_of_lib_prisma_in_route_layer
 * 
 * Constraint: The Route layer (specifically app/api/daily-book/route.ts) is prohibited 
 * from importing @/lib/prisma to prevent direct coupling between the API route 
 * and the database layer.
 * 
 * The assertion checks the source content of the target file to ensure no 
 * import statement references '@/lib/prisma'.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/daily-book/route.ts');
  
  // Assert file exists to ensure we aren't passing vacuously
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Cannot read file at ${targetPath}`);
  }

  // The oracle: The file content must not contain an import from "@/lib/prisma"
  // This detects the violation documented in the finding.
  const unauthorizedImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  const match = content.match(unauthorizedImportPattern);

  expect(match, `Violation: Forbidden import of "@/lib/prisma" found in ${targetPath}`).toBeNull();
});
