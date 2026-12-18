import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier for architectural boundary: Route layer (app/api/journal-entries/[id]/route.ts)
 * must not import '@/lib/prisma'.
 * 
 * This test uses the TypeScript Compiler API to parse the source file and scan
 * for ImportDeclarations that reference the forbidden module path.
 */
test('test_route_layer_prisma_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: The test PASSES if the forbidden import is ABSENT.
  // The test FAILS if the forbidden import is PRESENT.
  expect(foundForbiddenImport, 
    'Architectural violation: app/api/journal-entries/[id]/route.ts must not directly import "@/lib/prisma".'
  ).toBe(false);
});
