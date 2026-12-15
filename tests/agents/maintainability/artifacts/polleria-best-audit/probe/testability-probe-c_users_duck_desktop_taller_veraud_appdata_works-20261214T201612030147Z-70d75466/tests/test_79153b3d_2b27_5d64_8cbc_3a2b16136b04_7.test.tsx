import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: probe-007
 * Finding: 79153b3d-2b27-5d64-8cbc-3a2b16136b04
 * 
 * Verifies that the route file 'app/api/leaves/route.ts' does not contain
 * direct import statements for the Prisma client ('@/lib/prisma').
 * 
 * This module enforces architectural separation by parsing the AST of the 
 * target file and failing if a forbidden import path is identified.
 */
test('test_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file ${filePath} does not exist`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct imports of the database access layer
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If the import exists, the test fails.
  // We expect no such import to exist in a healthy architecture.
  expect(
    hasForbiddenImport, 
    'Architectural violation: app/api/leaves/route.ts imports @/lib/prisma directly.'
  ).toBe(false);
});
