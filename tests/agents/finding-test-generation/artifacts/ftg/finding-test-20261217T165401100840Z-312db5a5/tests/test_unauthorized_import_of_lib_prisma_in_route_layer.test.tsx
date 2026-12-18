import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_unauthorized_import_of_lib_prisma_in_route_layer
 * 
 * Verifies that the route handler app/api/daily-book/route.ts does not import the 
 * Prisma client directly, as mandated by the architectural boundaries defined in 
 * "specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md".
 * 
 * The constraint strictly prohibits importing @/lib/prisma in the Route layer to 
 * maintain modularity and prevent direct database access.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const targetFilePath = join(repoRoot, 'app/api/daily-book/route.ts');

  // Ensure the file exists before analysis
  let content: string;
  try {
    content = await readFile(targetFilePath, 'utf-8');
  } catch (err) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetFilePath}`);
  }

  // The oracle asserts that the prohibited import pattern does not exist in the source code.
  // The forbidden string is explicitly identified in the documentation and finding details.
  const forbiddenImport = '@/lib/prisma';
  
  const hasForbiddenImport = content.split('\n').some((line) => 
    line.includes(`import`) && line.includes(forbiddenImport)
  );

  expect(
    hasForbiddenImport,
    `Violation detected: The file ${targetFilePath} must not import ${forbiddenImport}. 
    Please refactor to use a service or repository layer.`
  ).toBe(false);
});
