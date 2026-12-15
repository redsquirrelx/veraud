import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding 68410e01-ab41-5454-a4b6-b8c51fd8067f:
 * Ensures the API route layer does not import the Prisma client directly.
 * 
 * The oracle scans the AST of 'app/api/journal-entries/accounts/route.ts'
 * and asserts that no ImportDeclaration points to '@/lib/prisma'.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const prohibitedImport = '@/lib/prisma';
  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === prohibitedImport) {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if the import exists (the violating condition).
  // Passes only when the import is absent.
  expect(
    foundProhibitedImport, 
    `Architectural violation: Found prohibited import of '${prohibitedImport}' in ${filePath}`
  ).toBe(false);
});
