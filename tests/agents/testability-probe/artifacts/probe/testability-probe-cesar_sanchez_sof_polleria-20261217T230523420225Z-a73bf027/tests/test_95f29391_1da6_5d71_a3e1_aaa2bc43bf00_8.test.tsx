import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification module to ensure app/api/executive-summary/route.ts does not 
 * import the prohibited global prisma client.
 * 
 * Boundary: The Route layer (API routes) must not import @/lib/prisma directly.
 */
test('test_route_has_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct import of the prohibited database client
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: Fail if the prohibited import is found.
  // This expects the file NOT to contain the import.
  expect(
    hasProhibitedImport, 
    'Architectural violation: route.ts imports @/lib/prisma directly. Use a service/repository layer.'
  ).toBe(false);
});
