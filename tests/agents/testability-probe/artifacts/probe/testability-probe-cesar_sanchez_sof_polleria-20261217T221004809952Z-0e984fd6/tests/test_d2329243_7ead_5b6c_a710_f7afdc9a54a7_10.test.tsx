import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the API route app/api/orders/route.ts does not contain direct 
 * imports of the Prisma client (@/lib/prisma).
 * 
 * Architectural boundary enforcement: The Route layer should interact with 
 * persistence solely through domain services or repositories.
 */
test('test_route_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app', 'api', 'orders', 'route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`Subject file not found: ${routePath}`);
  }

  const sourceCode = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundPrismaImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct imports of the Prisma client
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // Assertion: The unwanted condition (direct import of prisma) must be ABSENT.
  // This fails when the violation exists in the baseline and passes when fixed.
  expect(
    foundPrismaImport,
    'Violation: app/api/orders/route.ts contains a forbidden direct import of @/lib/prisma.'
  ).toBe(false);
});
