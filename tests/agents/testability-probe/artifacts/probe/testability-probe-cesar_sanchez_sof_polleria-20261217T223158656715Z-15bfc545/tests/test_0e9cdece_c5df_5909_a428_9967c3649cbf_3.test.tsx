import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification: probe-003
 * Ensures app/api/accounts/route.ts does not import '@/lib/prisma'.
 * Direct coupling between the API route and the DB client violates
 * project architectural boundaries.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`Subject not found at ${routePath}`);
  }

  const content = fs.readFileSync(routePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    content,
    ts.ScriptTarget.Latest,
    true
  );

  const foundForbiddenImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from the prohibited Prisma module alias
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The oracle: FAILS if the forbidden import is present.
  // PASSES when the architecture is respected (no direct prisma imports).
  expect(
    foundForbiddenImport,
    'Architectural violation: app/api/accounts/route.ts must not import @/lib/prisma directly.'
  ).toBe(false);
});
