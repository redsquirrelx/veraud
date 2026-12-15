import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of architectural constraint:
 * The route handler app/api/accounting-periods/route.ts must not import the Prisma client 
 * directly from '@/lib/prisma'.
 */
test('test_route_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  const foundPrismaImport = (node: ts.Node): boolean => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check if the import path is exactly '@/lib/prisma'
        // or effectively mapping to that location
        if (moduleSpecifier.text === '@/lib/prisma') {
          return true;
        }
      }
    }
    return node.forEachChild(foundPrismaImport) ?? false;
  };

  const hasViolation = foundPrismaImport(sourceFile);

  // The assertion must FAIL if the violation persists.
  // We expect 'hasViolation' to be false.
  expect(hasViolation, 'Violation found: app/api/accounting-periods/route.ts contains a forbidden direct import of @/lib/prisma').toBe(false);
});
