import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding d2329243-7ead-5b6c-a710-f7afdc9a54a7:
 * Architectural boundary enforcement: The Route layer (app/api/orders/route.ts) 
 * must not directly import the database client from @/lib/prisma.
 * 
 * This test uses the TypeScript Compiler API to analyze the source file's AST 
 * and verify that no import statement matches the prohibited pattern.
 */
test('test_prohibited_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/orders/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceContent = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  let prohibitedImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the prohibited import path
        if (moduleSpecifier.text === '@/lib/prisma') {
          prohibitedImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting the absence of the prohibited import path
  expect(prohibitedImportFound, 'Architectural boundary violation: app/api/orders/route.ts contains a direct import from @/lib/prisma').toBe(false);
});
