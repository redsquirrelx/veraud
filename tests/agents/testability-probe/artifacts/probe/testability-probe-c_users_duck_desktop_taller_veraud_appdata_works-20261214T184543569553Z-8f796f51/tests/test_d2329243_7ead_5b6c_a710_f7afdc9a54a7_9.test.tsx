import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: d2329243-7ead-5b6c-a710-f7afdc9a54a7
 * Architectural Constraint: API routes (app/api/orders/route.ts) must not import '@/lib/prisma'.
 *
 * The oracle performs a static analysis of the source file to ensure that no 'ImportDeclaration'
 * references the forbidden path. If found, the assertion fails, indicating a violation.
 */
test('test_api_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app', 'api', 'orders', 'route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`Subject file not found at: ${routePath}`);
  }

  const sourceCode = fs.readFileSync(routePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const forbiddenImport = '@/lib/prisma';
  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === forbiddenImport) {
        foundForbiddenImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting ABSENCE of the forbidden import.
  // This fails when the import is present (denouncing the finding).
  expect(foundForbiddenImport, `The file ${routePath} should not directly import ${forbiddenImport}`).toBe(false);
});
