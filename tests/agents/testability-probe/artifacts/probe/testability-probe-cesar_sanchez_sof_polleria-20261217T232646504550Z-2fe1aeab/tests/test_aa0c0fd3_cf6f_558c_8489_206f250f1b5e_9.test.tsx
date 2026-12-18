import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification: test_no_direct_prisma_import_in_route_3
 * 
 * Verifies that the file 'app/api/daily-book/route.ts' does not contain an import 
 * declaration referencing '@/lib/prisma'.
 * 
 * This enforces the architectural requirement to avoid direct DB access in the route layer.
 */
test('test_no_direct_prisma_import_in_route_3', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const foundImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checks for the specific prohibited import path
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The condition is satisfied (HEALTHY) when the import is ABSENT.
  // Fails if the import is found (violating the architectural boundary).
  expect(foundImport, 'Found direct import of @/lib/prisma in app/api/daily-book/route.ts').toBe(false);
});
