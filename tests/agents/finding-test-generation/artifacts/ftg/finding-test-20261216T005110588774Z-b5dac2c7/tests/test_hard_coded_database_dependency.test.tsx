import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for 'Hard-coded Database Dependency' in 'app/api/balance-sheet/route.ts'.
 * 
 * Criterion: Components should allow the entries, states, dependencies and conditions
 * needed to execute their documented behaviors to be established and varied by the test.
 * 
 * Observation: The 'GET' function directly imports and uses a module-level 'prisma' instance.
 * This violates the principle of Dependency Injection, as the database dependency is
 * hard-coded and cannot be swapped for a test-specific mock or container during testing.
 * 
 * Compliant implementation: The handler should be defined in a way that accepts a
 * database client (or repository) as an argument, allowing injection of a mock.
 */
it('test_hard_coded_database_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // Verify the file contains the problematic direct import and its usage within the function scope.
  // The import 'import { prisma } from "@/lib/prisma";' signifies the singleton dependency.
  const hasDirectImport = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g.test(content);
  
  // The usage pattern: 'await prisma.accountingAccount.findMany' 
  // indicates it is being accessed directly within the GET function.
  const hasDirectUsage = /prisma\.\w+\.\w+/g.test(content);

  // The assertion passes if the dependency is correctly abstracted (i.e., not directly used).
  // A refactored version would inject the prisma instance and would not reference the singleton 
  // globally within the route handler's scope.
  const isHardCoded = hasDirectImport && hasDirectUsage;

  expect(isHardCoded, 
    'The GET function in app/api/balance-sheet/route.ts directly imports and uses the ' +
    'module-level "prisma" instance, preventing dependency injection for testing. ' +
    'Refactor to inject the database client.'
  ).toBe(false);
});
