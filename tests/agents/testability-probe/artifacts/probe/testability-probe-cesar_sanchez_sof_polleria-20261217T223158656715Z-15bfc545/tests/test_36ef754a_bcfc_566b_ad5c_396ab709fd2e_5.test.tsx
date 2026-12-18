import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification: Ensure no direct import of "@/lib/prisma" exists in app/api/accounting-periods/route.ts.
 * The test parses the file as an AST and iterates through ImportDeclarations to verify
 * that no import source equals "@/lib/prisma".
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  const forbiddenImport = '@/lib/prisma';
  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === forbiddenImport) {
          foundForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the forbidden import is ABSENT (HEALTHY state).
  // If foundForbiddenImport is true, the condition persists and we fail.
  expect(
    foundForbiddenImport, 
    `Architectural violation: ${forbiddenImport} found in ${filePath}. Route layer must not import Prisma directly.`
  ).toBe(false);
});
