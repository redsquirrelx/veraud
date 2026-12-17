import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * Constraint: The Route layer (app/api/...) is strictly restricted from importing 
 * or using @/lib/prisma, as per specifications in:
 * specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md
 * 
 * This test statically scans all files in `app/api/` to ensure none contain 
 * imports matching "@/lib/prisma". A compliant implementation must move 
 * database logic to a service/repository layer and consume that layer instead 
 * of accessing Prisma directly.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const apiDir = path.join(repoRoot, 'app', 'api');
  
  // Verify directory exists to ensure analysis is not running against empty set
  expect(fs.existsSync(apiDir), 'app/api directory must exist for analysis').toBe(true);

  const findFiles = (dir: string): string[] => {
    let results: string[] = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(findFiles(fullPath));
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(fullPath);
      }
    }
    return results;
  };

  const files = findFiles(apiDir);
  const forbiddenImport = '@/lib/prisma';
  const violations: string[] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    // Regex searches for standard import lines referencing the forbidden path
    if (content.includes(`from "${forbiddenImport}"`) || content.includes(`from '${forbiddenImport}'`)) {
      violations.push(path.relative(repoRoot, file));
    }
  }

  expect(violations, `Prohibited direct dependencies on ${forbiddenImport} found in: ${violations.join(', ')}`).toHaveLength(0);
});
