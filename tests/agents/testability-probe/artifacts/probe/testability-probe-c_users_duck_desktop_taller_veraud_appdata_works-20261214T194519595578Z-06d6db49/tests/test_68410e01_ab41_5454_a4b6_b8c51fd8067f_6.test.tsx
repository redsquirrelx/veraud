import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding 68410e01-ab41-5454-a4b6-b8c51fd8067f:
 * Ensures the file 'app/api/journal-entries/accounts/route.ts' does not import 
 * the Prisma client directly, enforcing the architectural boundary between 
 * the Route layer and the Persistence/Service layer.
 */
test('test_route_layer_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Subject file not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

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

  // Assertion: If foundForbiddenImport is true, the test fails, 
  // confirming the violation persists.
  expect(foundForbiddenImport, `Architecture violation: ${filePath} must not import ${forbiddenImport}`).toBe(false);
});
