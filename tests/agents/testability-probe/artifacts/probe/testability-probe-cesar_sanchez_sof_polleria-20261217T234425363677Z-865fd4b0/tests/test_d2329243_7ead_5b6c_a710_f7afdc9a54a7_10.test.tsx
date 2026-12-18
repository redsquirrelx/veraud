import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that app/api/orders/route.ts does not contain a direct import
 * of the database client '@/lib/prisma'.
 * 
 * This architectural check ensures that the API layer maintains separation
 * of concerns and delegates data access to service layers or abstractions.
 */
test('test_no_direct_prisma_import_in_orders_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/orders/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundForbiddenImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checks for direct import of @/lib/prisma or equivalent path
        return moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma');
      }
    }
    return false;
  });

  // The oracle asserts that the prohibited import is ABSENT.
  // FAILS if the import exists.
  expect(
    foundForbiddenImport,
    'Architectural violation: app/api/orders/route.ts must not directly import @/lib/prisma'
  ).toBe(false);
});
