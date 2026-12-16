import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for 'Hard-coded Database Dependency' in app/api/balance-sheet/route.ts.
 * 
 * The constraint requires that the 'GET' function does not rely on a module-level 
 * singleton 'prisma' instance, as this prevents dependency injection during testing.
 * 
 * This test uses static code analysis to verify that 'prisma' is not directly imported
 * and used in a way that implies coupling to the singleton instance. A compliant 
 * implementation should ideally rely on an injected client or service, not a 
 * direct module import of '@/lib/prisma'.
 */
it('test_hard_coded_database_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(filePath, 'utf-8');

  // We look for the hard-coded dependency import
  const hasPrismaImport = /import\s+\{\s*prisma\s*\}\s+from\s+["']@\/lib\/prisma["']/.test(content);
  
  // We check if the 'GET' function body references the 'prisma' singleton 
  // (which is a variable name imported from the module)
  // This indicates that the component is locked to the singleton and cannot be mocked.
  const usesPrismaSingleton = /await\s+prisma\./.test(content);

  // Compliant implementation: The code must NOT import the singleton directly 
  // or use it inside the GET handler. If this fails, it means the dependency 
  // is still hard-coded.
  const isHardCoded = hasPrismaImport && usesPrismaSingleton;

  expect(
    isHardCoded,
    `The component ${filePath} contains a hard-coded database dependency on the prisma singleton, which prevents test controllability.`
  ).toBe(false);
});
