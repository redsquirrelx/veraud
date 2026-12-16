import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that app/api/accounting/dashboard/route.ts does not directly import
 * the Prisma client instance from "@/lib/prisma".
 * 
 * This check enforces the architectural boundary: API routes should interact
 * with service/domain layers rather than the database client directly.
 */
test('test_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from the restricted path
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited condition is ABSENT.
  // Fails if the import is found (the unwanted state).
  expect(hasProhibitedImport, 'The route layer must not import @/lib/prisma directly').toBe(false);
});
