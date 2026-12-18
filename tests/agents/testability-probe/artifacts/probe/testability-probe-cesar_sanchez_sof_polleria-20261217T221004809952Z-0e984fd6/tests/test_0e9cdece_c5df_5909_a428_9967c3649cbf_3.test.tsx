import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification for finding 0e9cdece-c5df-5909-a428-9967c3649cbf:
 * The API route at app/api/accounts/route.ts currently violates architectural
 * boundaries by importing 'prisma' directly from '@/lib/prisma'.
 * 
 * This oracle performs static analysis to ensure that the import statement
 * is absent, indicating compliance with the refactoring requirement.
 */
test('test_route_layer_does_not_import_prisma', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not defined');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf8');
  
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
        // Detect imports from '@/lib/prisma' or '@prisma/client'
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text === '@prisma/client') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion FAILS when the forbidden import is present (current state).
  // The assertion PASSES when the import is removed (corrected state).
  expect(hasPrismaImport, 'app/api/accounts/route.ts should not import @/lib/prisma directly').toBe(false);
});
