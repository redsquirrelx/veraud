import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * This test verifies that the Route layer (app/api/accounts/route.ts) does not 
 * violate the architectural boundary defined in 
 * `specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md`.
 * 
 * Specifically, the Route layer is strictly prohibited from importing `@/lib/prisma` 
 * or directly executing database queries.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  // Target file within the route layer scope
  const targetPath = path.join(repoRoot, 'app/api/accounts/route.ts');
  
  // Ensure target exists
  expect(fs.existsSync(targetPath), `Target file ${targetPath} must exist`).toBe(true);

  const content = fs.readFileSync(targetPath, 'utf-8');

  // Check for direct imports of the forbidden dependency
  const hasPrismaImport = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/g.test(content);
  
  // Check for usage of the 'prisma' object in the route code
  // This detects direct queries (e.g., prisma.accountingAccount.findMany)
  const hasPrismaUsage = /prisma\.(accountingAccount|findMany|findUnique|create|update|delete)/g.test(content);

  const isViolating = hasPrismaImport || hasPrismaUsage;

  // The assertion: The file should NOT contain these patterns if it complies with the architectural boundary.
  // This will fail in the current state, confirming the violation.
  expect(isViolating, `The Route layer at ${targetPath} is prohibited from importing @/lib/prisma or executing queries directly.`).toBe(false);
});
