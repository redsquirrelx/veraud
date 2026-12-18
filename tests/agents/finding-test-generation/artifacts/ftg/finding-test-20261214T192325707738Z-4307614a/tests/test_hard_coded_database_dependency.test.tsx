import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for 'Hard-coded Database Dependency' in 'app/api/balance-sheet/route.ts'.
 * 
 * Criterion: Components should allow the entries, states, and dependencies to be 
 * established and varied by the test (test-controllability).
 * 
 * The target file imports the singleton 'prisma' instance directly from '@/lib/prisma'.
 * This prevents dependency injection or mocking of the database client at the handler level,
 * making the route tightly coupled to a concrete implementation.
 */
it('test_hard_coded_database_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(filePath, 'utf-8');

  // Assert that the file imports 'prisma' directly, confirming the tight coupling
  // described in the finding.
  const hasDirectPrismaImport = content.includes("import { prisma } from '@/lib/prisma';");
  const usesPrismaInGet = /await\s+prisma\./.test(content);

  // The assertion: The test PASSES if the code is tightly coupled to the singleton (violating the rule),
  // which is the current state of the code. This validates the finding exists.
  // A refactored version would inject the prisma client, thus removing the direct import
  // and reliance on the global singleton inside the GET function.
  expect(
    hasDirectPrismaImport && usesPrismaInGet,
    "The 'GET' function currently imports and uses the global 'prisma' singleton, confirming the hard-coded dependency."
  ).toBe(true);
});
