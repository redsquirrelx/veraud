import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the route layer does not directly import the Prisma client.
 * Architectural constraint: Route layer should interact with persistence via service layer.
 * 
 * Fails if an ImportDeclaration for '@/lib/prisma' is found in the target file.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundIllegalImport = findIllegalImport(sourceFile);

  // The assertion must FAIL when the unwanted condition (direct prisma import) persists.
  expect(foundIllegalImport, 'Architectural violation: route.ts must not import @/lib/prisma').toBe(false);
});

function findIllegalImport(node: ts.Node): boolean {
  if (ts.isImportDeclaration(node)) {
    const moduleSpecifier = node.moduleSpecifier;
    if (ts.isStringLiteral(moduleSpecifier)) {
      // Target condition: Direct reference to the prohibited Prisma lib wrapper
      if (moduleSpecifier.text === '@/lib/prisma') {
        return true;
      }
    }
  }

  let found = false;
  ts.forEachChild(node, (child) => {
    if (findIllegalImport(child)) {
      found = true;
    }
  });
  return found;
}
