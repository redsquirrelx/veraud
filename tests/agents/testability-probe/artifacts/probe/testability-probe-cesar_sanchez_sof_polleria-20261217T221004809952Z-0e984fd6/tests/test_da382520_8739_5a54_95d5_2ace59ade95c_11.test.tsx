import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint:
 * The API route app/api/accounting/dashboard/route.ts must not import '@lib/prisma'.
 * This module checks for the existence of such imports in the AST.
 */
test('test_route_no_prisma_import_2', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const routePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  if (!fs.existsSync(routePath)) {
    throw new Error('NOT_VERIFIABLE: Target source file not found');
  }

  const sourceContent = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct import of the prohibited database client path
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma')) {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The prohibited condition must be ABSENT. 
  // Fails if the import exists (the baseline violation).
  expect(
    hasProhibitedImport,
    `Detected prohibited dependency on @/lib/prisma in ${routePath}. API routes must encapsulate database access.`
  ).toBe(false);
});
