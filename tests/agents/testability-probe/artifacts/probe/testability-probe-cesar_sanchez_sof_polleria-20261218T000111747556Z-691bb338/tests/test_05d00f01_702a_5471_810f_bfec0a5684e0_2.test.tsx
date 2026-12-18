import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: Enforces the architectural boundary by ensuring that
 * the API route for cash flow statements does not import the Prisma client 
 * directly from @/lib/prisma.
 */
test('test_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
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
        // Checking for direct import of @/lib/prisma
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that the prohibited import MUST NOT exist in the file.
  // The assertion FAILS if the import is found (the persisted unwanted condition).
  expect(
    hasProhibitedImport,
    'Violation: app/api/cash-flow-statement/route.ts contains a direct import of @/lib/prisma. This breaks architectural boundaries.'
  ).toBe(false);
});
