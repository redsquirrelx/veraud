import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary:
 * The Route layer (app/api/daily-book/route.ts) is prohibited from importing @/lib/prisma.
 * 
 * Strategy:
 * Analyze the source code of the target file to ensure it does not contain
 * an 'import ... from "@/lib/prisma"'. A compliant implementation should 
 * delegate data access to a service layer instead of direct database imports.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const targetPath = join(repoRoot, 'app/api/daily-book/route.ts');
  
  // Verify file existence
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`Target file not found at ${targetPath}`);
  }

  // Regex to detect forbidden import: import ... from "@/lib/prisma"
  // This matches both 'import { x } from "@/lib/prisma"' and 'import x from "@/lib/prisma"'
  const forbiddenImportPattern = /import\s+.*?\s+from\s+["']@\/lib\/prisma["'];?/;

  const hasForbiddenImport = forbiddenImportPattern.test(content);

  // Assertion: The file MUST NOT contain the forbidden import.
  // Fails if the import exists (violation), passes if it is absent (compliant).
  expect(
    hasForbiddenImport,
    'Violation: The Route layer (app/api/daily-book/route.ts) imports @/lib/prisma, which is strictly prohibited.'
  ).toBe(false);
});
