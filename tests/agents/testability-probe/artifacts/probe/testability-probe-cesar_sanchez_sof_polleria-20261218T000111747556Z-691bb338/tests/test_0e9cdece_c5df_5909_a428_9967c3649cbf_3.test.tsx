import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural constraint: API routes must not import 
 * the database client directly (avoiding direct coupling to '@/lib/prisma').
 * 
 * Strategy: Parses the AST of the target file to detect ImportDeclarations
 * where the module specifier is exactly '@/lib/prisma'.
 */
test('test_api_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasDirectPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if the forbidden import exists.
  // When refactored, the test will pass.
  expect(hasDirectPrismaImport, 'API route contains a forbidden direct import of @/lib/prisma').toBe(false);
});
