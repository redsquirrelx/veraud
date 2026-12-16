import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that app/api/accounting-periods/route.ts does not import @/lib/prisma.
 * The test fails if a direct import of the prisma module is found in the AST.
 */
test('test_route_does_not_import_prisma_3', () => {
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

  let prismaImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If prismaImportFound is true, the unwanted condition persists (FAIL).
  // The test passes only when prismaImportFound is false (HEALTHY).
  expect(prismaImportFound, 'Found forbidden import @/lib/prisma in route.ts').toBe(false);
});
