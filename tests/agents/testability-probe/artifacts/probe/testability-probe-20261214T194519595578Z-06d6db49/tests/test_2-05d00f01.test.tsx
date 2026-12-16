import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural constraint:
 * API routes (app/api/**) must not import the prisma client instance directly from '@/lib/prisma'.
 * This decoupling prevents the Route layer from becoming tightly coupled to the persistence layer.
 */
test('test_route_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const foundProhibitedImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the specific forbidden import path
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The assertion passes if the forbidden import is NOT present.
  // Fails if the architectural violation is still detected in the source.
  expect(
    foundProhibitedImport,
    `Architectural violation: ${routePath} imports "@/lib/prisma" directly.`
  ).toBe(false);
});
