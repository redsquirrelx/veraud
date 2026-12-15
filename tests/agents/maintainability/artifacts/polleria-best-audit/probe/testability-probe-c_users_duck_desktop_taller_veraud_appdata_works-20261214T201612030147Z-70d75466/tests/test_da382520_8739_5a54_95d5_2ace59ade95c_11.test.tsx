import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification: Check that app/api/accounting/dashboard/route.ts does not import 
 * the Prisma client directly from the @/lib/prisma module. 
 * 
 * The architectural boundary requires database access to be encapsulated within
 * services, preventing the route layer from being tightly coupled to the ORM client.
 */
test('test_route_does_not_import_prisma', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let hasProhibitedImport = false;

  // Visit AST nodes to find import declarations
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the path @/lib/prisma, commonly imported in route files
        // matching the finding description's prohibited import.
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: Fail if prohibited import exists (current violating state).
  // Passing this test requires removing the import of "@/lib/prisma" from the file.
  expect(
    hasProhibitedImport,
    'Violation: app/api/accounting/dashboard/route.ts should not import @/lib/prisma'
  ).toBe(false);
});
