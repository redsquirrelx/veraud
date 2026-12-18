import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of architectural boundary enforcement.
 * Ensures 'app/api/journal-entries/route.ts' does not contain direct imports 
 * from '@/lib/prisma'.
 */
test('test_no_prisma_import_in_journal_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundIllegalImport = sourceFile.statements.some((statement) => {
    if (ts.isImportDeclaration(statement)) {
      const moduleSpecifier = statement.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for any import from the prohibited path
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The assertion FAILS when the unwanted condition persists (import exists).
  // The assertion PASSES when the unwanted condition is absent (import removed).
  expect(
    foundIllegalImport,
    "The API route app/api/journal-entries/route.ts must not import directly from '@/lib/prisma' to maintain architectural separation."
  ).toBe(false);
});
