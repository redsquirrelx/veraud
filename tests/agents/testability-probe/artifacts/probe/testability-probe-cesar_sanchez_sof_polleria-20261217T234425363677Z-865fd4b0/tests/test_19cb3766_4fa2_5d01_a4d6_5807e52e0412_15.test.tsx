import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of Hard-coded Database Dependency in app/api/balance-sheet/route.ts.
 * The test fails if the route directly imports the 'prisma' singleton from '@/lib/prisma'.
 * A corrected implementation should use dependency injection or an abstraction layer, 
 * removing the specific module-level import.
 */
test('test_no_direct_prisma_import_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not defined');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'balance-sheet', 'route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          const importClause = node.importClause;
          if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
            const hasPrisma = importClause.namedBindings.elements.some(
              (el) => el.name.text === 'prisma'
            );
            if (hasPrisma) {
              foundForbiddenImport = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting ABSENCE of the hardcoded dependency.
  // Fails if foundForbiddenImport is true.
  expect(foundForbiddenImport, 'Found direct import of @/lib/prisma in app/api/balance-sheet/route.ts. This prevents dependency injection.').toBe(false);
});
