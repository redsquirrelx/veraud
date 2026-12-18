import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification module: Enforces architectural boundary prohibiting
 * direct Prisma client imports in the API route layer.
 * 
 * Strategy: AST analysis using TypeScript compiler API.
 * The test fails if an ImportDeclaration targeting "@/lib/prisma" is found
 * in app/api/journal-entries/[id]/route.ts.
 */

test('test_route_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const routePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`NOT_VERIFIABLE: Source file not found at ${routePath}`);
  }

  const sourceContent = fs.readFileSync(routePath, 'utf8');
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

  // Assertion: Fail if the prohibited import exists.
  // When this is refactored away, prismaImportFound will be false, and the test will pass.
  expect(prismaImportFound, `Prohibited import '@/lib/prisma' found in ${routePath}`).toBe(false);
});
