import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that 'app/api/balance-sheet/route.ts' does not import the 'prisma' singleton 
 * from '@/lib/prisma'. Direct imports of module-level database singletons couple 
 * handlers to production database instances, preventing dependency injection for unit tests.
 * 
 * This test fails if the import statement is detected, signifying the presence of the 
 * architectural coupling.
 */
test('test_no_direct_prisma_singleton_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        const importClause = node.importClause;
        if (importClause?.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          const hasPrisma = importClause.namedBindings.elements.some(
            (el) => el.name.text === 'prisma'
          );
          if (hasPrisma) {
            hasPrismaImport = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Failure: the coupling condition persists.
  // Success: the direct import has been removed/refactored.
  expect(hasPrismaImport, 'Found direct import of prisma singleton in app/api/balance-sheet/route.ts').toBe(false);
});
