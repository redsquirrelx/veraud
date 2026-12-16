import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * Constraint: The Route layer is strictly restricted from importing @/lib/prisma
 * under any circumstances, as per specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md.
 * 
 * This test statically scans the 'app/api/accounts/route.ts' file to ensure
 * no import declaration exists for the '@/lib/prisma' module. 
 * If found, the architecture boundary is violated.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable is not set.');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  
  // Verify file existence to prevent vacuous success
  if (!fs.existsSync(routePath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${routePath}`);
  }

  const content = fs.readFileSync(routePath, 'utf-8');

  // Regex to detect import { ... } from "@/lib/prisma" or import ... from "@/lib/prisma"
  // The architectural constraint specifically targets imports from the Prisma wrapper.
  const prismaImportRegex = /import\s+.*\s+from\s+["']@\/lib\/prisma["'];?/;
  
  const hasViolation = prismaImportRegex.test(content);

  expect(
    hasViolation, 
    'Violation found: app/api/accounts/route.ts imports @/lib/prisma, which is strictly prohibited.'
  ).toBe(false);
});
