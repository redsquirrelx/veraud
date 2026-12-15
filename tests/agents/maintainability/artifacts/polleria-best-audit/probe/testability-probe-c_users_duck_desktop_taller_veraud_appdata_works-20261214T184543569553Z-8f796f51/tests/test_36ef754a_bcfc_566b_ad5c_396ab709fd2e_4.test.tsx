import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that app/api/accounting-periods/route.ts does not directly import
 * the Prisma client module (@/lib/prisma).
 * 
 * This architectural constraint ensures the route layer interacts with the
 * database only through service-layer abstractions, preventing tight coupling.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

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
        // Checking for imports from '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (direct prisma import) must be ABSENT.
  // Fails if the import exists, enforcing the architectural boundary.
  expect(
    prismaImportFound,
    'Violation: app/api/accounting-periods/route.ts must not import @/lib/prisma directly. Use the service layer instead.'
  ).toBe(false);
});
