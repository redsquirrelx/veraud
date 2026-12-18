import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Prohibited Import of @/lib/prisma in app/api/journal-entries/route.ts
 * 
 * This test uses the TypeScript Compiler API to parse the AST of the target file
 * and verify that no direct import declaration exists for '@/lib/prisma'.
 * The assertion fails if the prohibited import is found (the HEALTHY invariant).
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT env var not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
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
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the prohibited condition is absent.
  // The test PASSES if the import is NOT found.
  expect(
    hasProhibitedImport,
    `Direct import of '@/lib/prisma' detected in app/api/journal-entries/route.ts. 
    The architecture requires interacting with a service/repository layer.`
  ).toBe(false);
});
