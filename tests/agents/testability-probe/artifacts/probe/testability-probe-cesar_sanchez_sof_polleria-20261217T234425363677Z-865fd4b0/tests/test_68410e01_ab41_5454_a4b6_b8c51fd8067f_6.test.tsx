import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that 'app/api/journal-entries/accounts/route.ts' does not directly import
 * the prisma client instance from '@/lib/prisma', ensuring adherence to architectural 
 * boundaries (Separation of Concerns between Route and Data layers).
 */
test('test_route_layer_no_prisma_import_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('Environment variable TALLERCITO_REPO_ROOT must be defined.');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The forbidden import must be ABSENT for the test to pass.
  // Fails if the import exists, enforcing the architectural boundary.
  expect(hasPrismaImport, 'Architectural Violation: app/api/journal-entries/accounts/route.ts contains forbidden import of @/lib/prisma').toBe(false);
});
