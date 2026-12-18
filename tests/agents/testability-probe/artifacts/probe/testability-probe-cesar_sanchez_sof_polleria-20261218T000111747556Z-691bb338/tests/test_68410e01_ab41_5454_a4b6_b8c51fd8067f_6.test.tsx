import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier: test_route_layer_does_not_import_prisma_2
 * 
 * Objective: Enforce architectural boundary by checking that 'app/api/journal-entries/accounts/route.ts'
 * does not import '@/lib/prisma'.
 * 
 * This test parses the file using the TypeScript compiler API to inspect the AST for ImportDeclarations
 * with a module specifier matching '@/lib/prisma'.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const targetPath = path.join(repoRoot, 'app/api/journal-entries/accounts/route.ts');

  if (!fs.existsSync(targetPath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${targetPath}`);
  }

  const sourceFile = ts.createSourceFile(
    targetPath,
    fs.readFileSync(targetPath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let importsPrisma = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          importsPrisma = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If importsPrisma is true, the architectural violation exists.
  // We assert that the violation is ABSENT (importsPrisma === false).
  expect(importsPrisma, `Architectural Violation: ${targetPath} must not import '@/lib/prisma'`).toBe(false);
});
