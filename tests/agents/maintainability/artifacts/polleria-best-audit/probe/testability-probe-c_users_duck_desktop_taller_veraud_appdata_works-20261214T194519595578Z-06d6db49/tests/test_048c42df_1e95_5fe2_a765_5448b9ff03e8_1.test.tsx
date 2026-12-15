import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural boundaries for API route layer.
 * The route layer (app/api/...) should not directly import the database client (prisma).
 * This test uses the TypeScript Compiler API to identify prohibited imports of '@/lib/prisma'.
 */
test('test_route_does_not_import_prisma', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file ${filePath} not found`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the prohibited import is ABSENT (Healthy invariant).
  // Fails if the import exists.
  expect(
    foundProhibitedImport,
    'Architectural violation: app/api/journal-entries/route.ts imports @/lib/prisma directly'
  ).toBe(false);
});
