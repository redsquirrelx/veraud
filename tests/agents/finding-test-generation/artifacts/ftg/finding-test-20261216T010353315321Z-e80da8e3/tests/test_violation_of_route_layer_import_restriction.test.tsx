import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary: Route layer (app/api/...)
 * must not import @/lib/prisma.
 * 
 * This test statically analyzes the source code of the specified route file
 * to detect prohibited direct imports of the Prisma client, ensuring the
 * separation of concerns between API routes and the data access layer.
 */
it('test_violation_of_route_layer_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetFilePath = join(repoRoot, 'app/api/journal-entries/[id]/route.ts');

  // Verify file exists to ensure we are testing the intended target
  let content: string;
  try {
    content = readFileSync(targetFilePath, 'utf8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetFilePath}`);
  }

  /**
   * Oracle: The Route layer is prohibited from importing @/lib/prisma.
   * We search for the specific import declaration.
   */
  const importRegex = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  const matches = [...content.matchAll(importRegex)];

  // The assertion passes if NO forbidden imports are found.
  // If matches exist, the test will fail, indicating a violation.
  expect(
    matches.length,
    `Violation detected: Route layer imports @/lib/prisma in ${targetFilePath}. 
    This bypasses the service/domain layer and violates architectural constraints.`
  ).toBe(0);
});
