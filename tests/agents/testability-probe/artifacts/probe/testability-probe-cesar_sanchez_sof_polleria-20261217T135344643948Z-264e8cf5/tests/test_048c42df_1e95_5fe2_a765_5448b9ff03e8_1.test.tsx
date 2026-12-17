import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of architectural boundary:
 * The API Route layer (app/api/journal-entries/route.ts) must not import 
 * the Prisma client directly from '@/lib/prisma'.
 * 
 * This test uses the TypeScript Compiler API to parse the file and 
 * verify that no static imports from '@/lib/prisma' are present.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const forbiddenImport = '@/lib/prisma';
  let found = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === forbiddenImport) {
          found = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the forbidden import is ABSENT.
  // Fails if the import exists (the reported violation).
  expect(
    found,
    `Architectural violation: File ${filePath} imports the Prisma client directly from ${forbiddenImport}.`
  ).toBe(false);
});
