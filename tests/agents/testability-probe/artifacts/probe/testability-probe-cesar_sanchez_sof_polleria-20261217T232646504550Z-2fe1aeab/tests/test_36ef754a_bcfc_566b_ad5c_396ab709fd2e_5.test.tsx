import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: test_route_layer_no_prisma_import
 * 
 * Asserts that app/api/accounting-periods/route.ts does not directly import
 * the '@/lib/prisma' module. This enforces the architectural boundary requiring
 * data access to go through service layers rather than the Prisma client.
 * 
 * Fails if the import exists (unwanted state persists).
 * Passes if the import is absent (healthy state).
 */
test('test_route_layer_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');

  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct import of '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion must FAIL if the prohibited condition is present.
  expect(hasPrismaImport, 'Route layer app/api/accounting-periods/route.ts contains prohibited import of @/lib/prisma').toBe(false);
});
