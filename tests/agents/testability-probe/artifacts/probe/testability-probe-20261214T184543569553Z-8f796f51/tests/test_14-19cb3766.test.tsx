import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability: Ensure the route handler does not rely on a 
 * hard-coded module-level singleton import of the Prisma client.
 * 
 * This test uses the TypeScript Compiler API to perform static analysis on 
 * app/api/balance-sheet/route.ts. It looks for import declarations 
 * specifically targeting the '@/lib/prisma' module, which is the pattern 
 * identified as a blocker for dependency injection.
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from the identified singleton path
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts the HEALTHY state: the forbidden import must NOT be present.
  // This fails when the singleton dependency persists.
  expect(
    foundForbiddenImport, 
    'The module app/api/balance-sheet/route.ts imports the global singleton @/lib/prisma, preventing DI.'
  ).toBe(false);
});
