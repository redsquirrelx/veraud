import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: 19cb3766-4fa2-5d01-a4d6-5807e52e0412
 * 
 * Checks that the file 'app/api/balance-sheet/route.ts' does not import the 
 * global singleton 'prisma' from '@/lib/prisma'.
 * 
 * The presence of this import indicates a hard-coded database dependency that 
 * hinders unit testing and dependency injection.
 */
test('test_no_direct_prisma_singleton_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        const importClause = node.importClause;
        if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          // Check for 'prisma' in named imports
          if (importClause.namedBindings.elements.some(el => el.name.text === 'prisma')) {
            hasForbiddenImport = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion FAILS when the forbidden singleton import persists.
  // PASSES when the import is removed/refactored.
  expect(hasForbiddenImport, 'Found direct import of singleton "prisma" from "@/lib/prisma" in app/api/balance-sheet/route.ts. This must be refactored to allow dependency injection.').toBe(false);
});
