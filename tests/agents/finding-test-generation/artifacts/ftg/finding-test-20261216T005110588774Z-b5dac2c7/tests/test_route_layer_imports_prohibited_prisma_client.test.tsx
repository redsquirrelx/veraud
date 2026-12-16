import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary constraint:
 * The Route layer (app/api/leaves/route.ts) is strictly prohibited from 
 * importing @/lib/prisma, as the route layer must interact with services 
 * rather than performing direct database queries.
 */
it('test_route_layer_imports_prohibited_prisma_client', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routeFilePath = join(repoRoot, 'app/api/leaves/route.ts');
  
  let fileContent: string;
  try {
    fileContent = await readFile(routeFilePath, 'utf-8');
  } catch (e) {
    throw new Error(`Could not read target file at ${routeFilePath}`);
  }

  // The oracle: The file must not contain an import statement for '@/lib/prisma'.
  // This verifies the architectural constraint defined in the architectural-boundaries criterion.
  const prismaImportRegex = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/g;
  const matches = fileContent.match(prismaImportRegex);

  expect(
    matches,
    `Violation: The file ${routeFilePath} imports @/lib/prisma, which is strictly prohibited in the Route layer.`
  ).toBeNull();
});
