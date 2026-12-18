import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_unauthorized_import_of_lib_prisma_in_route_layer
 * 
 * Constraint: The Route layer (specifically app/api/daily-book/route.ts) is prohibited 
 * from importing '@/lib/prisma'. This is a violation of the architectural boundary 
 * which mandates that route handlers should interact with the service layer, 
 * not the persistence layer directly.
 * 
 * Strategy: Analyze the source code content of app/api/daily-book/route.ts 
 * to ensure that the forbidden import statement does not exist.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const targetPath = path.join(repoRoot, 'app/api/daily-book/route.ts');

  // Verify file existence to avoid false passes
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // Assert that the forbidden import does not exist in the file content.
  // The line "import { prisma } from "@/lib/prisma";" is the specific violation.
  // We check for the import pattern to ensure modularity compliance.
  const forbiddenImportPattern = /import\s+.*\s+from\s+['"]@\/lib\/prisma['"]/g;
  
  const hasForbiddenImport = forbiddenImportPattern.test(content);

  expect(
    hasForbiddenImport,
    'Violation: The file app/api/daily-book/route.ts contains an unauthorized import of "@/lib/prisma". ' +
    'The Route layer must not access the persistence layer directly.'
  ).toBe(false);
});
