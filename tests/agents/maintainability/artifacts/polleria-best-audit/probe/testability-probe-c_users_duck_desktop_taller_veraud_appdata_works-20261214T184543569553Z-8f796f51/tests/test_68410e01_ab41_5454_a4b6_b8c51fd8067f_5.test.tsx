import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural boundary:
 * The 'app/api/journal-entries/accounts/route.ts' file must NOT import 
 * the Prisma client directly from '@/lib/prisma'.
 */
test('test_route_layer_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if the import exists (the condition we want to eliminate)
  expect(
    hasForbiddenImport,
    'Violation: app/api/journal-entries/accounts/route.ts contains a direct import of @/lib/prisma, which violates architectural constraints.'
  ).toBe(false);
});
