import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for: Violation of Route layer import restriction
 * 
 * According to architectural specs (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md),
 * the Route layer is strictly prohibited from importing @/lib/prisma.
 * 
 * This test performs a static analysis of the source code in 'app/api/journal-entries/[id]/route.ts'
 * to ensure that the forbidden dependency '@/lib/prisma' is not imported.
 * 
 * A compliant implementation should delegate database access to a service or domain layer
 * (e.g., @/lib/services/journal-entries.service) instead of direct Prisma usage.
 */
it('test_violation_of_route_layer_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable is not defined.');
  }

  const routeFilePath = join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  // Ensure the file exists before checking content
  let content: string;
  try {
    content = readFileSync(routeFilePath, 'utf-8');
  } catch (err) {
    throw new Error(`Failed to read target file at ${routeFilePath}: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Regex to detect 'import { ... } from "@/lib/prisma"' or similar variations
  // The constraint specifically mentions prohibiting imports of @/lib/prisma
  const forbiddenImportPattern = /import\s+.*\s+from\s+["']@\/lib\/prisma["']/g;
  
  const matches = content.match(forbiddenImportPattern);

  // Assertion: The file should NOT contain any import of the forbidden module.
  // If matches is not null, the rule is violated.
  expect(matches, `Violation: The Route layer file ${routeFilePath} must not import @/lib/prisma. Found imports: ${matches}`).toBeNull();
});
