import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_import_of_lib_prisma_in_route_layer
 * 
 * This test enforces the architectural constraint defined in the documentation:
 * "The Route layer is strictly restricted from importing @/lib/prisma under any circumstances."
 * 
 * The test scans the source code of the Route layer (specifically files in app/api/)
 * and asserts that no module contains an import declaration pointing to '@/lib/prisma'.
 * A compliant implementation must remove this direct dependency, likely by delegating 
 * database interactions to a service layer.
 */
it('test_prohibited_import_of_lib_prisma_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const apiLayerPath = path.join(repoRoot, 'app', 'api');
  
  // Recursively find all files in app/api
  const walk = (dir: string): string[] => {
    let results: string[] = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(walk(fullPath));
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(fullPath);
      }
    }
    return results;
  };

  const routeFiles = walk(apiLayerPath);
  
  // Ensure we actually found files to verify against the constraint
  expect(routeFiles.length).toBeGreaterThan(0);

  const forbiddenPattern = /from\s+["']@\/lib\/prisma["']/;

  for (const filePath of routeFiles) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const hasForbiddenImport = forbiddenPattern.test(content);
    
    // Assert that the file does not contain the forbidden import
    // If it does, the test fails, indicating a violation of the architectural boundary.
    expect(
      hasForbiddenImport,
      `Violation found: ${path.relative(repoRoot, filePath)} imports @/lib/prisma, which is prohibited in the Route layer.`
    ).toBe(false);
  }
});
