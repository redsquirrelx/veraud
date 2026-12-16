import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of architectural constraint: Route layers should not directly import
 * the Prisma client or the '@/lib/prisma' singleton. 
 * This ensures loose coupling between API routes and the data access layer.
 */
test('test_route_layer_no_prisma_import_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const targetFilePath = path.join(repoRoot, 'app/api/daily-book/route.ts');

  if (!fs.existsSync(targetFilePath)) {
    throw new Error(`Subject not found at ${targetFilePath}`);
  }

  const sourceCode = fs.readFileSync(targetFilePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const unauthorizedImports: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Check for direct prisma client or the internal lib wrapper
        if (importPath === '@prisma/client' || importPath === '@/lib/prisma') {
          unauthorizedImports.push(importPath);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the list of forbidden imports is empty.
  // This test FAILS when the imports exist, enforcing the healthy state.
  expect(
    unauthorizedImports,
    `Prohibited direct database imports found in ${targetFilePath}: ${unauthorizedImports.join(', ')}`
  ).toHaveLength(0);
});
