import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for Architectural Boundaries: Route layer import restriction.
 * 
 * Constraint: The Route layer (app/api/...) is prohibited from importing @/lib/prisma.
 * This test statically scans the 'app/api/journal-entries/[id]/route.ts' file
 * to ensure it does not import the Prisma client, enforcing the separation of
 * concerns between the API layer and the database access layer.
 */
it('test_violation_of_route_layer_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  // Ensure the target file exists to avoid vacuous success
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // The oracle: The Route layer is strictly prohibited from importing @/lib/prisma.
  // We look for any import statement that points to the prisma library module.
  const importPattern = /import\s+.*from\s+["']@\/lib\/prisma["']/g;
  const hasForbiddenImport = importPattern.test(content);

  expect(
    hasForbiddenImport,
    `Violation detected: ${targetPath} imports @/lib/prisma, which is forbidden by architectural constraints.`
  ).toBe(false);
});
