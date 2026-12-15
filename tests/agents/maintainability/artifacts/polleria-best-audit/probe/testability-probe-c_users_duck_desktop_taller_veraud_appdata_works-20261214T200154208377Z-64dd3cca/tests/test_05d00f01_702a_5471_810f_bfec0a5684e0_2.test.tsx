import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint:
 * API routes in `app/api/` must not directly import the Prisma client instance
 * from `@/lib/prisma`. This enforces the layer separation and requires
 * business logic to reside in domain services.
 */
test('test_route_does_not_import_prisma', async () => {
  const routePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/api/cash-flow-statement/route.ts'
  );

  const sourceCode = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const imports: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        imports.push(moduleSpecifier.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is present if '@/lib/prisma' is explicitly imported
  const hasProhibitedImport = imports.includes('@/lib/prisma');

  // ORACLE: The test FAILS if the prohibited dependency is found.
  // It PASSES only when the dependency is removed, indicating the architectural
  // violation is resolved.
  expect(
    hasProhibitedImport,
    `Architectural violation: route.ts directly imports '@/lib/prisma'. Expected this import to be removed.`
  ).toBe(false);
});
