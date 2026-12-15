import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: probe-006
 * Enforces that 'app/api/journal-entries/accounts/route.ts' does not import 
 * the Prisma client directly from '@/lib/prisma'.
 * 
 * The oracle passes if the AST analysis confirms the absence of the 
 * forbidden dependency declaration.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  const forbiddenImportSource = '@/lib/prisma';
  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === forbiddenImportSource) {
          foundForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The forbidden import must be ABSENT.
  // Fails if the import exists (denounced condition persists).
  expect(
    foundForbiddenImport, 
    `Violation detected: ${filePath} imports from '${forbiddenImportSource}', which is prohibited in the Route layer.`
  ).toBe(false);
});
