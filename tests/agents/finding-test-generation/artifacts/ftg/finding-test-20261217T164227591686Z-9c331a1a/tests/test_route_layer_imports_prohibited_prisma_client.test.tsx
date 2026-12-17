import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary:
 * "The Route layer is strictly restricted from importing @/lib/prisma under any circumstances."
 * 
 * This test parses the source code of app/api/leaves/route.ts to ensure that the
 * Prisma client (@/lib/prisma) is not imported, as it constitutes a direct coupling 
 * between the API route layer and the database access layer, violating the 
 * modularity requirements defined in specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md.
 */
it('test_route_layer_imports_prohibited_prisma_client', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/api/leaves/route.ts');
  const content = readFileSync(filePath, 'utf-8');

  // Regex to detect forbidden import: import { ... } from "@/lib/prisma";
  // The documentation explicitly prohibits importing @/lib/prisma.
  const prismaImportRegex = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  
  const matches = content.match(prismaImportRegex);

  // The assertion succeeds if no such import is found, failing if it exists.
  expect(matches, `Found prohibited import of @/lib/prisma in ${filePath}`).toBeNull();
});
