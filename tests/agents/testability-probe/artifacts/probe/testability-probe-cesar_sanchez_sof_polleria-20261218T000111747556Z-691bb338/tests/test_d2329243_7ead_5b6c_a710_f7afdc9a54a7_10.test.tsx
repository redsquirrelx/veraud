import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Ensure app/api/orders/route.ts does not directly import "@/lib/prisma".
 * The architectural constraint dictates that routes should access data via services
 * or abstractions, not direct client instantiation.
 *
 * This test fails if it detects the specific banned import string in the AST.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = path.join(repoRoot, 'app/api/orders/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  const bannedImportSource = '@/lib/prisma';
  let foundBannedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === bannedImportSource) {
        foundBannedImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundBannedImport is true, the condition persists and we must FAIL.
  // We assert it is FALSE to ensure the violation is absent.
  expect(foundBannedImport, `Violation detected: ${filePath} contains a direct import of ${bannedImportSource}`).toBe(false);
});
