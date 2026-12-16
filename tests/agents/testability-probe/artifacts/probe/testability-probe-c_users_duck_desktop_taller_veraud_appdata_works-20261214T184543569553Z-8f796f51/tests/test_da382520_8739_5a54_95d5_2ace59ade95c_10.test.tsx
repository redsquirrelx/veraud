import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: Enforces the architectural boundary by checking 
 * that the API Route layer (specifically app/api/accounting/dashboard/route.ts)
 * does not directly import the database client from '@/lib/prisma'.
 * 
 * The violation occurs if any 'ImportDeclaration' refers to the module specifier '@/lib/prisma'.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not defined');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at ${filePath}`);
  }

  const sourceContent = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  let prismaImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion failure when the unwanted condition (direct prisma import) persists.
  // PASSES only when the import is absent.
  expect(
    prismaImportFound,
    'Violation: app/api/accounting/dashboard/route.ts must not import @/lib/prisma directly.'
  ).toBe(false);
});
