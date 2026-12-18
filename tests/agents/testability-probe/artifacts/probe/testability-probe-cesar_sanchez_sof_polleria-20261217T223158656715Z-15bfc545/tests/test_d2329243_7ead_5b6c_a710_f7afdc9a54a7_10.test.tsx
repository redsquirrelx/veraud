import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint: app/api/orders/route.ts must not 
 * directly import the prisma client from "@/lib/prisma". 
 * 
 * This test uses the TypeScript Compiler API to analyze the AST of the target file
 * and ensures that no ImportDeclaration points to the prohibited module path.
 */
test('test_api_route_avoids_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const targetPath = path.join(repoRoot, 'app/api/orders/route.ts');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${targetPath}`);
  }

  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking if import path refers to the prohibited prisma lib
        const importPath = moduleSpecifier.text;
        if (importPath === '@/lib/prisma' || importPath.endsWith('/lib/prisma')) {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the prohibited condition (presence of import) is ABSENT.
  // Fails if the import exists.
  expect(
    foundProhibitedImport,
    'Violation: app/api/orders/route.ts directly imports prisma from @/lib/prisma'
  ).toBe(false);
});
