import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that app/api/accounting/dashboard/route.ts 
 * does not directly import the database client from '@/lib/prisma'.
 * 
 * This check uses the TypeScript compiler API to parse the source file and 
 * traverse the AST for ImportDeclaration nodes.
 */
test('test_no_direct_prisma_import_in_route_4', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app', 'api', 'accounting', 'dashboard', 'route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion must FAIL if the prohibited import is found.
  // PASS only when the dependency is removed/refactored.
  expect(hasProhibitedImport, 
    'Found prohibited import of "@/lib/prisma" in app/api/accounting/dashboard/route.ts. ' +
    'The Route layer must not import the database client directly.'
  ).toBe(false);
});
