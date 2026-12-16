import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verifies that the Route layer (app/api/**) does not import the Prisma client instance
 * directly from `@/lib/prisma`.
 *
 * Constraint: The Route layer is strictly restricted from importing @/lib/prisma under any circumstances
 * to ensure separation of concerns between API routes and database access.
 *
 * Strategy: Scan all TypeScript files under `app/api/` for the specific forbidden import pattern.
 */
it('test_prohibited_import_of_lib_prisma_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const apiDir = path.join(repoRoot, 'app', 'api');
  
  // Forbidden pattern: import ... from "@/lib/prisma"
  const forbiddenImportPattern = /from\s+['"]@\/lib\/prisma['"]/g;

  function findFiles(dir: string): string[] {
    let results: string[] = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat && stat.isDirectory()) {
        results = results.concat(findFiles(filePath));
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(filePath);
      }
    }
    return results;
  }

  const routeFiles = findFiles(apiDir);
  
  // Ensure we are actually scanning files
  expect(routeFiles.length).toBeGreaterThan(0);

  const violations: string[] = [];

  for (const filePath of routeFiles) {
    const content = fs.readFileSync(filePath, 'utf-8');
    if (forbiddenImportPattern.test(content)) {
      violations.push(path.relative(repoRoot, filePath));
    }
  }

  // Assertion: No file in the API layer should contain the forbidden import
  expect(
    violations, 
    `Forbidden import of @/lib/prisma found in the following Route layer files: ${violations.join(', ')}`
  ).toHaveLength(0);
});
