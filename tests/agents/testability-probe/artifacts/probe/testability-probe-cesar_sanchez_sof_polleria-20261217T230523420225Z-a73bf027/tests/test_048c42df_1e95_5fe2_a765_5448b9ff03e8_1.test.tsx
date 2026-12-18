import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verify architectural boundaries: API routes must not directly depend on the 
 * Prisma client instance (@/lib/prisma).
 * 
 * This test uses the TypeScript Compiler API to parse the AST of the target route file 
 * and detect any import declaration matching the prohibited path.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const routePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  
  if (!fs.existsSync(routePath)) {
    throw new Error(`Target file not found: ${routePath}`);
  }

  const sourceCode = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check if the import path matches the prohibited '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts the HEALTHY state: the forbidden import must be ABSENT.
  // Fails if the import exists (violation found).
  expect(
    hasProhibitedImport, 
    'Architectural violation: route.ts directly imports @/lib/prisma'
  ).toBe(false);
});
