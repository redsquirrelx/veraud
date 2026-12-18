import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { process } from 'node:process';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * This test verifies that modules within the 'app/api' layer do not violate the
 * architectural constraint prohibiting the direct import of '@/lib/prisma'.
 * 
 * Justification: The project's architectural specifications (e.g., spec.md section 63/94)
 * strictly forbid the Route layer from interacting directly with the database layer.
 * A compliant implementation must use an intermediate service or repository layer.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  // Target file specifically identified in the finding
  const relativePath = 'app/api/accounts/route.ts';
  const filePath = join(repoRoot, relativePath);

  // Assert file existence to ensure valid analysis scope
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read file ${relativePath}`);
  }

  // The oracle: Scan for the forbidden import pattern in the source code.
  // The architectural constraint specifically bans direct imports of '@/lib/prisma'.
  const forbiddenImportPattern = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/;
  
  const hasForbiddenImport = forbiddenImportPattern.test(content);

  // Assertion: The test fails if the forbidden import is present.
  // This fails at the violating commit and passes when the import is removed.
  expect(
    hasForbiddenImport,
    `Violation: ${relativePath} contains a prohibited direct import of '@/lib/prisma'.`
  ).toBe(false);
});
