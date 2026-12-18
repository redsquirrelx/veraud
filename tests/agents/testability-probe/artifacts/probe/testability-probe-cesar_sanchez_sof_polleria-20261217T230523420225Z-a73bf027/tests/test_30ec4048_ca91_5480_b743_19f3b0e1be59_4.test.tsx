import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: test_route_layer_no_prisma_import
 * 
 * Ensures that the API route file `app/api/journal-entries/[id]/route.ts` 
 * does not contain a direct import from `@/lib/prisma`.
 * 
 * This enforces the architectural boundary that prevents the routing layer 
 * from accessing the database client directly.
 */
test('test_route_layer_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const findPrismaImport = (node: ts.Node): boolean => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        return true;
      }
    }
    return node.getChildren().some(findPrismaImport);
  };

  const hasProhibitedImport = findPrismaImport(sourceFile);

  // The oracle asserts the HEALTHY state: no prohibited import should exist.
  // Fails if the import is found.
  expect(
    hasProhibitedImport,
    'Architectural violation: app/api/journal-entries/[id]/route.ts imports @/lib/prisma directly.'
  ).toBe(false);
});
