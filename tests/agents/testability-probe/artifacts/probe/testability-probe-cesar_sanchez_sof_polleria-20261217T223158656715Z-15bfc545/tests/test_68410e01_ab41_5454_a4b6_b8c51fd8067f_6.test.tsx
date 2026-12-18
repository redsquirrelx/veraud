import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of architectural constraint:
 * The API route layer (app/api/journal-entries/accounts/route.ts) 
 * must not import '@/lib/prisma' directly.
 */
test('test_route_layer_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error('OBSOLETE_VERIFIER: Target file not found.');
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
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

  // The oracle asserts that the prohibited import is ABSENT.
  // Fails if the import exists (denounced condition present).
  expect(
    hasProhibitedImport,
    `Found prohibited import '@/lib/prisma' in ${filePath}`
  ).toBe(false);
});
