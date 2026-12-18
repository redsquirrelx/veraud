import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of architectural constraint:
 * API routes (app/api/...) must not import @/lib/prisma directly.
 * 
 * This test uses the TypeScript Compiler API to parse the AST of the target file
 * and verify that no ImportDeclaration matches the prohibited module specifier.
 */
test('test_api_route_avoids_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundProhibitedImport = findProhibitedImport(sourceFile);

  // The oracle asserts that the unwanted condition is ABSENT.
  // It FAILS if the prohibited import IS found.
  expect(
    foundProhibitedImport,
    `Found prohibited direct dependency on "@/lib/prisma" in ${filePath}. ` +
    `Architectural boundaries require DB access to be abstracted behind a service or repository layer.`
  ).toBe(false);
});

function findProhibitedImport(node: ts.Node): boolean {
  let found = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the exact prohibited path
        if (moduleSpecifier.text === '@/lib/prisma') {
          found = true;
        }
      }
    }
    if (!found) {
      ts.forEachChild(node, visit);
    }
  }

  visit(node);
  return found;
}
