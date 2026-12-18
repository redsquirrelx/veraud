import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Architectural boundary verification:
 * Ensures the Route layer ('app/api/journal-entries/accounts/route.ts') 
 * does not import the Prisma client directly from '@/lib/prisma'.
 * 
 * The oracle fails if the prohibited import is found in the AST.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File ${filePath} not found`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checks for import ... from "@/lib/prisma" or import "@/lib/prisma"
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the import is present, hasProhibitedImport is true, so we expect it to be false.
  // This fails the test when the violation is present.
  expect(hasProhibitedImport, 'Route layer must not import @/lib/prisma').toBe(false);
});
