import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * Constraint: Architectural boundaries prohibit the Route layer (app/api/**) 
 * from importing or using '@/lib/prisma'. This is defined in 
 * 'specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md'.
 * 
 * Strategy: Analyze source code content in app/api to detect explicit 
 * 'import ... from "@/lib/prisma"' statements.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');

  // Verify file exists
  expect(fs.existsSync(routePath), `Target file ${routePath} should exist`).toBe(true);

  const content = fs.readFileSync(routePath, 'utf-8');

  // Regex to detect the import line as defined in the finding
  const prismaImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  const hasForbiddenImport = prismaImportPattern.test(content);

  // Assertion: The API layer must NOT import the database layer directly.
  // This fails when the violation exists in the target file.
  expect(
    hasForbiddenImport, 
    'The Route layer (app/api/accounts/route.ts) is prohibited from importing @/lib/prisma.'
  ).toBe(false);
});
