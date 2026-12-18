import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_route_layer_imports_prohibited_prisma_client
 * 
 * Verifies that the Route layer (app/api/leaves/route.ts) does not import the Prisma client.
 * The architectural boundary documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md)
 * explicitly prohibits the Route layer from importing '@/lib/prisma' or executing queries directly.
 */
it('test_route_layer_imports_prohibited_prisma_client', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/api/leaves/route.ts');
  
  // Ensure the file exists before analysis
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (e) {
    throw new Error(`Target file not found at ${filePath}`);
  }

  // Look for the specific forbidden import statement
  // This verifies the architectural constraint: "The Route layer is strictly restricted 
  // from importing @/lib/prisma under any circumstances."
  const hasPrismaImport = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/gm.test(content);

  expect(
    hasPrismaImport, 
    'The file app/api/leaves/route.ts contains a forbidden import of @/lib/prisma, which violates the architectural boundary documentation.'
  ).toBe(false);
});
