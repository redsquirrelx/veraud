import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural boundary:
 * The file 'app/api/executive-summary/route.ts' must NOT import 'prisma' 
 * directly from '@/lib/prisma'. 
 * 
 * This test uses the TypeScript Compiler API to parse the AST of the file
 * and verify that no ImportDeclaration references the forbidden module path.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');

  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let forbiddenImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the specific forbidden path as identified in the finding
        if (moduleSpecifier.text === '@/lib/prisma') {
          forbiddenImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the forbidden import is ABSENT.
  // Fails if the import exists (denounced condition persists).
  expect(
    forbiddenImportFound,
    'Violation: app/api/executive-summary/route.ts imports @/lib/prisma directly.'
  ).toBe(false);
});
