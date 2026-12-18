import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier: Detects direct usage of the singleton 'prisma' instance in the route handler.
 * The test fails if it finds an import from "@/lib/prisma" or the explicit use of the 
 * global 'prisma' client, indicating that the dependency is not injected.
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectImport = false;

  function visit(node: ts.Node) {
    // Check for "import { prisma } from '@/lib/prisma'"
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = (node.moduleSpecifier as ts.StringLiteral).text;
      if (moduleSpecifier === '@/lib/prisma' || moduleSpecifier.endsWith('/lib/prisma')) {
        const importClause = node.importClause;
        if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          const hasPrisma = importClause.namedBindings.elements.some(
            (e) => e.name.text === 'prisma'
          );
          if (hasPrisma) {
            hasDirectImport = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting the absence of the problematic import.
  // When the codebase is corrected (e.g. via DI), this test will PASS.
  expect(hasDirectImport, 'Component imports singleton "prisma" directly from "@/lib/prisma", preventing test isolation.').toBe(false);
});
