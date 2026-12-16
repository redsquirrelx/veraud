import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for Architectural Boundary Violation:
 * The documentation (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md)
 * explicitly prohibits the Route layer (app/api/*) from importing @/lib/prisma.
 * 
 * This test parses the source code of the target file to ensure it does not contain
 * an import statement that resolves to the forbidden lib/prisma module.
 */
it('test_prohibited_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const targetPath = join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  let fileContent: string;
  try {
    fileContent = readFileSync(targetPath, 'utf-8');
  } catch (err) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // Regex to detect imports of @/lib/prisma. 
  // Matches: 
  // import { ... } from "@/lib/prisma";
  // import ... from "@/lib/prisma";
  const forbiddenImportPattern = /import\s+.*from\s+["']@\/lib\/prisma["']/g;
  
  const matches = fileContent.match(forbiddenImportPattern);

  // The assertion: The file MUST NOT contain any imports from "@/lib/prisma".
  // If matches is not null, it means the violation exists, so we expect it to be null.
  expect(
    matches, 
    `Violation detected: File ${targetPath} contains forbidden import of @/lib/prisma`
  ).toBeNull();
});
