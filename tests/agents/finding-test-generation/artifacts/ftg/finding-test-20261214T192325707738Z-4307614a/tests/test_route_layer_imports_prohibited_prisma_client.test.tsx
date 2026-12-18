import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_route_layer_imports_prohibited_prisma_client
 * 
 * This test verifies the architectural constraint defined in:
 * specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md
 * 
 * Constraint: "The Route layer is prohibited from importing @/lib/prisma or executing queries."
 * 
 * Strategy:
 * The test performs static source code analysis on 'app/api/leaves/route.ts' to ensure 
 * the file does not contain an 'import' statement for '@/lib/prisma'.
 */
it('test_route_layer_imports_prohibited_prisma_client', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/leaves/route.ts');

  // Verify file existence to avoid false positives from empty analysis
  expect(fs.existsSync(targetPath), `Target file ${targetPath} should exist`).toBe(true);

  const content = fs.readFileSync(targetPath, 'utf8');

  // Regex to detect: import { ... } from "@/lib/prisma" or similar
  // The constraint specifically mentions prohibiting imports from "@/lib/prisma"
  const prismaImportRegex = /import\s+.*from\s+['"]@\/lib\/prisma['"]/g;

  const hasForbiddenImport = prismaImportRegex.test(content);

  // The assertion succeeds if the forbidden import is NOT found.
  // It fails if the file contains an import from @/lib/prisma.
  expect(
    hasForbiddenImport,
    'Violation: app/api/leaves/route.ts must not import @/lib/prisma, but such an import was found.'
  ).toBe(false);
});
