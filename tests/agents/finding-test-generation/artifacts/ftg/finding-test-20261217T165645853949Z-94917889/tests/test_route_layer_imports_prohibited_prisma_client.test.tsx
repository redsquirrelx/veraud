import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary: The Route layer is prohibited from 
 * importing @/lib/prisma or executing queries.
 * 
 * This test statically analyzes the source code of app/api/leaves/route.ts to ensure
 * that the Prisma client is not imported, as documented in 
 * specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md.
 */
it('test_route_layer_imports_prohibited_prisma_client', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routePath = join(repoRoot, 'app/api/leaves/route.ts');
  const content = readFileSync(routePath, 'utf-8');

  // Verify the file exists and was read
  expect(content).toBeDefined();
  expect(content.length).toBeGreaterThan(0);

  // Assertion: The file MUST NOT contain an import statement for '@/lib/prisma'.
  // We look for the explicit import line as documented in the finding.
  const prismaImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  const matches = content.match(prismaImportPattern);

  expect(matches, `Violation found: ${routePath} imports prohibited @/lib/prisma client`).toBeNull();
});
