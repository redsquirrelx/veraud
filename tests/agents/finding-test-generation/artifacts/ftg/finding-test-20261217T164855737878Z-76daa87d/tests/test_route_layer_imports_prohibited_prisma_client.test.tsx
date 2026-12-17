import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Constraint: The Route layer is prohibited from importing @/lib/prisma or executing queries.
 * 
 * This test statically analyzes the source code of app/api/leaves/route.ts to ensure that
 * the Prisma client is not imported, as per the architectural documentation requirement:
 * "Restricción estricta: No importar @/lib/prisma bajo ninguna circunstancia."
 */
it('test_route_layer_imports_prohibited_prisma_client', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = join(repoRoot, 'app/api/leaves/route.ts');
  
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${filePath}`);
  }

  // Check for the forbidden import pattern
  const hasPrismaImport = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g.test(content);

  // The assertion fails if the forbidden import is present
  expect(hasPrismaImport, 'app/api/leaves/route.ts must not import @/lib/prisma').toBe(false);
});
