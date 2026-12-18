import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification Test: Prohibited direct dependency on Prisma in Route layer.
 * 
 * Constraint: The Route layer (app/api/**) is prohibited from importing @/lib/prisma.
 * 
 * This test statically analyzes the source code of 'app/api/accounts/route.ts'
 * to ensure it does not contain an import statement for '@/lib/prisma'.
 * 
 * Compliant implementation: The route should delegate database operations to a
 * service layer (e.g., in lib/services/**) which is permitted to access the database.
 */

it('test_prohibited_direct_dependency_on_prisma_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const routePath = join(repoRoot, 'app/api/accounts/route.ts');
  
  // Ensure the file exists before checking
  let content: string;
  try {
    content = readFileSync(routePath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${routePath}`);
  }

  // The oracle asserts that the Route layer (app/api/accounts/route.ts) 
  // must not import '@/lib/prisma'.
  // We match the import pattern specifically mentioned in the architectural documentation.
  const prismaImportPattern = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/g;
  const matches = content.match(prismaImportPattern);

  // Assertion: The file should not contain any match for the forbidden import.
  // If 'matches' is not null, it means a direct dependency was found.
  expect(
    matches, 
    `Violation: app/api/accounts/route.ts imports @/lib/prisma, which is strictly prohibited by architectural constraints.`
  ).toBeNull();
});
