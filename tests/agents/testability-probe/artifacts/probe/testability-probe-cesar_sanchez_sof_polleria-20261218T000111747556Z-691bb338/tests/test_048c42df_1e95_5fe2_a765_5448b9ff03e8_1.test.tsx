import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module for PROBE-001
 * Scenario: Checks that app/api/journal-entries/route.ts does not import @/lib/prisma.
 * Strategy: Parses the file AST and ensures no ImportDeclaration references the prohibited path.
 */

test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found: ${targetPath}`);
  }

  const sourceContent = fs.readFileSync(targetPath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  const foundProhibitedImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the specific prohibited architectural boundary import
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The oracle asserts the HEALTHY state: presence of the direct import is a FAILURE.
  // When the refactor is applied and the import is removed, this assertion will pass.
  expect(
    foundProhibitedImport,
    'Violation: app/api/journal-entries/route.ts should not import @/lib/prisma directly.'
  ).toBe(false);
});
