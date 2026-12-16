import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Test: test_violation_of_route_layer_import_restriction
 * 
 * Verifies that modules in the 'app/api' layer do not import '@/lib/prisma'.
 * The architecture specification (specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md)
 * explicitly prohibits Route layers from accessing the Prisma client directly to ensure 
 * proper domain/service layer abstraction.
 */
it('test_violation_of_route_layer_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  // The violation is explicitly cited in app/api/journal-entries/[id]/route.ts
  const targetPath = join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  // Verify existence first
  let content: string;
  try {
    content = readFileSync(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${targetPath}`);
  }

  /**
   * The rule: Route layer is prohibited from importing @/lib/prisma.
   * 
   * Strategy: Analyze the import statements of the target route file.
   * A compliant implementation should use a service layer (e.g., JournalEntriesService)
   * instead of directly importing the Prisma client.
   */
  const prismaImportRegex = /import\s+.*from\s+['"]@\/lib\/prisma['"]/g;
  const hasViolation = prismaImportRegex.test(content);

  // Assertion: The forbidden import must not exist.
  // This fails when the architectural boundary is violated.
  expect(
    hasViolation, 
    `Architecture Violation: ${targetPath} imports @/lib/prisma, which is strictly prohibited.`
  ).toBe(false);
});
