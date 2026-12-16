import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of architectural constraint:
 * The file app/api/journal-entries/route.ts should NOT import the prisma client instance
 * directly from "@/lib/prisma" to maintain separation of concerns.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Subject file not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundDirectPrismaImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check if the import path matches the forbidden pattern
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The oracle asserts that the forbidden import is ABSENT.
  // If foundDirectPrismaImport is true, the condition persists (FAIL).
  expect(
    foundDirectPrismaImport,
    'Violation: Found direct import of @/lib/prisma in app/api/journal-entries/route.ts'
  ).toBe(false);
});
