import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_prohibited_direct_dependency_on_prisma_in_route
 * 
 * Constraint: The Route layer (app/api/**) is prohibited from importing @/lib/prisma.
 * 
 * Rationale: Architectural boundaries dictate that API routes should delegate
 * database operations to service or repository layers to maintain separation
 * of concerns. This test parses the content of the target route file to ensure
 * it does not contain an 'import ... from "@/lib/prisma"'.
 */
it('test_prohibited_direct_dependency_on_prisma_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const routeFilePath = path.join(repoRoot, 'app/api/accounts/route.ts');

  // Verify file exists before analysis
  if (!fs.existsSync(routeFilePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${routeFilePath}`);
  }

  const content = fs.readFileSync(routeFilePath, 'utf-8');

  // Detect imports targeting the forbidden Prisma library
  // The architectural constraint specifically forbids importing @/lib/prisma
  const forbiddenImportPattern = /import\s+.*from\s+["']@\/lib\/prisma["']/g;
  
  const hasForbiddenImport = forbiddenImportPattern.test(content);

  // Assertion: The forbidden import must not be present
  expect(
    hasForbiddenImport,
    'Violation: app/api/accounts/route.ts imports @/lib/prisma, which is prohibited by architecture constraints.'
  ).toBe(false);
});
