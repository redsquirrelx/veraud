import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * Constraint: The Route layer is strictly restricted from importing @/lib/prisma.
 * This test scans files in 'app/api' to ensure they do not contain import statements
 * pointing to '@/lib/prisma'.
 * 
 * This satisfies the architectural boundary rule by enforcing dependency direction:
 * API routes must use service layers instead of direct DB access.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const apiLayerDir = path.join(repoRoot, 'app', 'api');
  
  // Verify directory exists to avoid vacuous success
  expect(fs.existsSync(apiLayerDir), 'API layer directory should exist').toBe(true);

  const forbiddenImport = '@/lib/prisma';

  // Recursive search for all .ts and .tsx files in app/api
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

  const routeFiles = walk(apiLayerDir);
  expect(routeFiles.length, 'Should analyze at least one API route file').toBeGreaterThan(0);

  for (const filePath of routeFiles) {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Check if the file imports the forbidden dependency
    // Matches imports like: import { prisma } from "@/lib/prisma";
    const hasForbiddenImport = content.includes(`from "${forbiddenImport}"`) || 
                               content.includes(`from '${forbiddenImport}'`);
    
    expect(
      hasForbiddenImport,
      `File ${path.relative(repoRoot, filePath)} is prohibited from importing ${forbiddenImport}`
    ).toBe(false);
  }
});
