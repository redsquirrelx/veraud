import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural constraint: Route layer MUST NOT import @/lib/prisma.
 * This test uses the TypeScript Compiler API to inspect the AST of the target file
 * and assert that no ImportDeclaration points to the prohibited module.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const routeFilePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');
  
  if (!fs.existsSync(routeFilePath)) {
    throw new Error(`Target file not found: ${routeFilePath}`);
  }

  const sourceContent = fs.readFileSync(routeFilePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for imports of "@/lib/prisma" which represents the DB client
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import is ABSENT.
  // Fails if the import exists (indicating violation).
  expect(
    foundProhibitedImport,
    'Architectural violation: app/api/executive-summary/route.ts imports @/lib/prisma directly.'
  ).toBe(false);
});
