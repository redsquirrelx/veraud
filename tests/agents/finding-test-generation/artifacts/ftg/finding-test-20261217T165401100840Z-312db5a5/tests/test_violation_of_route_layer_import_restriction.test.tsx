import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_violation_of_route_layer_import_restriction
 * 
 * Constraint: The Route layer (app/api/**) is strictly prohibited from importing @/lib/prisma.
 * 
 * This test statically analyzes the source code of the route layer to detect forbidden 
 * imports of '@/lib/prisma'. This ensures that the architectural boundary is maintained,
 * preventing direct coupling between API routes and the database layer. 
 * A compliant implementation must move query logic into a Service or Domain layer.
 */

it('test_violation_of_route_layer_import_restriction', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set.');
  }

  const routePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  // Verify the file exists so the test doesn't pass vacuously
  expect(fs.existsSync(routePath), `Target file ${routePath} must exist`).toBe(true);

  const content = fs.readFileSync(routePath, 'utf-8');

  // Check for the forbidden import pattern as documented
  // Pattern: import { ... } from "@/lib/prisma" or similar imports of the prisma client
  const forbiddenImportRegex = /from\s+["']@\/lib\/prisma["']/g;
  const matches = content.match(forbiddenImportRegex);

  // Assertion: If matches exist, the constraint is violated.
  // A clean implementation must have zero such imports in this layer.
  expect(
    matches, 
    `Architectural violation: ${routePath} imports @/lib/prisma, which is strictly prohibited.`
  ).toBeNull();
});
