import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier for finding 68410e01-ab41-5454-a4b6-b8c51fd8067f
 * Checks that the API route 'app/api/journal-entries/accounts/route.ts'
 * does not import the Prisma client instance directly from '@/lib/prisma'.
 */
test('test_no_prisma_import_in_route_layer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const forbiddenImport = '@/lib/prisma';
  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === forbiddenImport) {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion must FAIL if the forbidden import exists.
  // We expect hasForbiddenImport to be false (HEALTHY state).
  expect(hasForbiddenImport, `Architectural violation: ${forbiddenImport} is imported in the route layer.`).toBe(false);
});
