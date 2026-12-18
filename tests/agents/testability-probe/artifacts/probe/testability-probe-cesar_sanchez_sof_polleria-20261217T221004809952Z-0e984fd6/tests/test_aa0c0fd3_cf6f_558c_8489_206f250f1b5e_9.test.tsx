import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint:
 * Ensure that app/api/daily-book/route.ts does not directly import the prisma client.
 * This enforces a separation of concerns by preventing direct DB access in the route layer.
 */
test('test_route_layer_does_not_import_prisma_3', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const forbiddenImports = ['@/lib/prisma', '@prisma/client'];
  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        if (forbiddenImports.includes(importPath)) {
          foundViolations.push(importPath);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assert that no forbidden prisma imports exist.
  // Fails if the route layer still directly imports the prisma client.
  expect(
    foundViolations, 
    `Forbidden direct Prisma imports found in app/api/daily-book/route.ts: ${foundViolations.join(', ')}`
  ).toHaveLength(0);
});
