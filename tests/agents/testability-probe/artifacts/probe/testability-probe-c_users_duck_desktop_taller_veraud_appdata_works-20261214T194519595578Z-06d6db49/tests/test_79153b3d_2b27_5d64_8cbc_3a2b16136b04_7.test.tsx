import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification: Ensure API route 'app/api/leaves/route.ts' does not import Prisma.
 * The architectural rule prohibits direct coupling between the API routing layer 
 * and the database layer (Prisma).
 * 
 * Strategy: Parse the source file AST to find any ImportDeclaration referencing 
 * the forbidden path "@/lib/prisma".
 */
test('test_api_route_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Check for imports from the forbidden Prisma library path
        if (importPath === '@/lib/prisma' || importPath.includes('/lib/prisma')) {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: Fail if the forbidden import is found.
  // We expect hasForbiddenImport to be false for the test to pass.
  expect(hasForbiddenImport, 'Violation: Found direct import of @/lib/prisma in app/api/leaves/route.ts').toBe(false);
});
