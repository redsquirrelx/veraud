import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for "Violation of Route layer import restriction".
 * 
 * Documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md)
 * explicitly prohibits the Route layer (app/api/**) from importing '@/lib/prisma'.
 * 
 * This test statically analyzes the source code of the route file to ensure
 * no prohibited import statement exists. A compliant implementation must
 * decouple the route layer from direct database access.
 */

it('test_violation_of_route_layer_import_restriction', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (err) {
    throw new Error(`Target file not found at ${targetPath}: ${err}`);
  }

  // The oracle asserts that the forbidden import string does not exist in the source.
  // The finding identifies the specific line: import { prisma } from "@/lib/prisma";
  const forbiddenImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  
  const hasForbiddenImport = forbiddenImportPattern.test(content);

  // If this assertion fails, the architecture violation is still present in the codebase.
  // A fix would remove this line and introduce a service/domain layer dependency instead.
  expect(hasForbiddenImport, `The file ${targetPath} must not import @/lib/prisma.`).toBe(false);
});
