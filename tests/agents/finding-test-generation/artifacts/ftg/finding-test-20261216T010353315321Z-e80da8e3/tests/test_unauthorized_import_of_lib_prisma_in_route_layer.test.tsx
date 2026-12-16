import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for "Unauthorized import of @/lib/prisma in Route layer".
 * 
 * The constraint (documented in specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md)
 * explicitly prohibits the Route layer from importing `@/lib/prisma`.
 * 
 * This test statically analyzes the source code of the component to ensure that
 * the illegal import statement is absent, enforcing the architectural boundary.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const targetFilePath = join(repoRoot, 'app/api/daily-book/route.ts');
  
  // Ensure the file exists before analysis
  let content: string;
  try {
    content = await readFile(targetFilePath, 'utf-8');
  } catch (err) {
    throw new Error(`Target file could not be read: ${targetFilePath}`);
  }

  // The oracle: The Route layer is strictly restricted from importing @/lib/prisma.
  // We check for the presence of an import line importing from '@/lib/prisma'.
  const prismaImportRegex = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/g;
  const hasUnauthorizedImport = prismaImportRegex.test(content);

  expect(
    hasUnauthorizedImport,
    `Violation detected: The file ${targetFilePath} must not import @/lib/prisma. 
     Refactor to use a service layer instead of direct database access.`
  ).toBe(false);
});
