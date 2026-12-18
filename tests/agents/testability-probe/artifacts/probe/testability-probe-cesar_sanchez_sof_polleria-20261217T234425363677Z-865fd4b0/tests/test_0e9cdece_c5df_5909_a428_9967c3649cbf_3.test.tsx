import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that app/api/accounts/route.ts does not directly import
 * the Prisma client instance from '@/lib/prisma'.
 * 
 * Architectural requirement: API routes should delegate database operations
 * to a service or repository layer, avoiding direct dependency on lib/prisma.
 */
test('test_route_layer_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (
        ts.isStringLiteral(moduleSpecifier) &&
        moduleSpecifier.text === '@/lib/prisma'
      ) {
        // Confirm it imports 'prisma' specifically
        const importClause = node.importClause;
        if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          return importClause.namedBindings.elements.some(
            (el) => el.name.text === 'prisma'
          );
        }
      }
    }
    return false;
  });

  // Assertion: The prohibited import must be ABSENT.
  // Fails if the import exists (confirming the finding).
  // Passes if the import is absent (confirming the fix).
  expect(foundImport, 'Direct import of "prisma" from "@/lib/prisma" detected in app/api/accounts/route.ts').toBe(false);
});
