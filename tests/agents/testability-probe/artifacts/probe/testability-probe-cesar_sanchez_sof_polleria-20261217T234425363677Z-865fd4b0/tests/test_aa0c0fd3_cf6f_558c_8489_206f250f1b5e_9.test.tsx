import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural boundaries:
 * Ensures app/api/daily-book/route.ts does not directly import the prisma client instance from '@/lib/prisma'.
 * The presence of this import indicates high coupling between the API layer and the database access layer.
 */
test('test_no_direct_prisma_import_in_route_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check if the import path matches the forbidden '@/lib/prisma' pattern
        if (moduleSpecifier.text === '@/lib/prisma') {
          // Verify that it is specifically importing 'prisma'
          if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
            const hasPrismaBinding = node.importClause.namedBindings.elements.some(
              (el) => el.name.text === 'prisma'
            );
            if (hasPrismaBinding) {
              hasPrismaImport = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The forbidden import must be absent (PASS) to ensure architectural isolation.
  // If the import is found, the assertion FAILS, signaling the presence of the defect.
  expect(
    hasPrismaImport,
    'Violation found: app/api/daily-book/route.ts directly imports "prisma" from "@/lib/prisma".'
  ).toBe(false);
});
