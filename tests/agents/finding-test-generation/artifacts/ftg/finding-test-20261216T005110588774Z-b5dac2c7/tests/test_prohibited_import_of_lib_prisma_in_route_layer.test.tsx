import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary: Route layer (app/api/*)
 * must not import '@/lib/prisma'.
 * 
 * This test statically parses the content of the target file to ensure
 * that the prohibited import '@/lib/prisma' is not present.
 * 
 * Compliance: The Route layer is strictly restricted from importing 
 * @/lib/prisma to prevent tight coupling between API routes and database access.
 */
it('test_prohibited_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const targetPath = join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // Regex matches 'import ... from "@/lib/prisma"' or similar variations using single/double quotes
  const prohibitedImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  
  const hasProhibitedImport = prohibitedImportPattern.test(content);

  // The assertion: if the prohibited import exists, the test fails.
  // A correct implementation will not have this import statement.
  expect(
    hasProhibitedImport,
    'Violation found: app/api/accounting/dashboard/route.ts contains a forbidden import of "@/lib/prisma".'
  ).toBe(false);
});
