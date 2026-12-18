import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for 'Hard-coded Database Dependency' in app/api/balance-sheet/route.ts.
 * 
 * The constraint requires that components should allow test-specific database or mock
 * injection. The current implementation imports 'prisma' directly from "@/lib/prisma",
 * making it a module-level singleton that cannot be overridden in isolation tests.
 * 
 * A compliant implementation should either accept a database client as an argument 
 * (Dependency Injection) or use a repository pattern, allowing tests to pass an 
 * interface-compatible mock or a test-dedicated database instance.
 */
it('test_hard_coded_database_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(filePath, 'utf-8');

  // Verify that the code relies on the singleton import
  const hasDirectPrismaImport = /import\s+\{.*prisma.*\}\s+from\s+["']@\/lib\/prisma["']/m.test(content);
  
  // Verify that the code uses the imported singleton variable directly in function scope
  // If it were properly injected, the 'GET' function or its dependencies would 
  // not be referencing the module-level 'prisma' constant.
  const usesPrismaSingleton = /await\s+prisma\.(accountingAccount|journalEntryDetail)\./m.test(content);

  /**
   * ORACLE:
   * The finding is that the component is hard-coded to a singleton.
   * If the component is NOT corrected, these patterns will be present.
   * If the component IS corrected (e.g., using a Repository Pattern or DI),
   * the direct reference to the singleton should be removed.
   */
  const isViolating = hasDirectPrismaImport && usesPrismaSingleton;

  expect(isViolating, 'Component should not directly reference the singleton "prisma" instance from @/lib/prisma, as it prevents dependency injection for testing.').toBe(false);
});
