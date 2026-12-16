import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification Test: test_route_layer_imports_prohibited_prisma_client
 * 
 * This test verifies the architectural constraint that route files must not 
 * import the Prisma client directly (@/lib/prisma).
 * 
 * Documentation Reference: specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md
 * Constraint: "The Route layer is prohibited from importing @/lib/prisma or executing queries."
 * 
 * The test reads the source code of `app/api/leaves/route.ts` and asserts that 
 * the forbidden import statement does not exist in the file content.
 */
it('test_route_layer_imports_prohibited_prisma_client', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routeFilePath = join(repoRoot, 'app/api/leaves/route.ts');
  
  // Ensure the file exists
  let content: string;
  try {
    content = readFileSync(routeFilePath, 'utf-8');
  } catch (e) {
    throw new Error(`Could not read target file at ${routeFilePath}`);
  }

  // The constraint forbids importing @/lib/prisma. 
  // We check for the explicit presence of this import statement.
  const hasForbiddenImport = content.includes("import { prisma } from \"@/lib/prisma\";") || 
                             content.includes("import { prisma } from '@/lib/prisma';");

  expect(
    hasForbiddenImport, 
    'Violation: app/api/leaves/route.ts imports @/lib/prisma, which is forbidden by architectural policy.'
  ).toBe(false);
});
