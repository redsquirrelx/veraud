import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural boundary:
 * The file 'app/api/journal-entries/[id]/route.ts' must not import '@/lib/prisma'.
 * 
 * This test uses the TypeScript compiler API to parse the source file and ensure 
 * no ImportDeclaration nodes target the restricted module path.
 */
test('test_route_layer_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Subject file not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let prismaImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (
        ts.isStringLiteral(moduleSpecifier) &&
        moduleSpecifier.text === '@/lib/prisma'
      ) {
        prismaImportFound = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted import should NOT exist.
  // Fails if the import is present, satisfying the HEALTHY invariant requirement.
  expect(prismaImportFound, `Architectural Violation: Found forbidden import of '@/lib/prisma' in ${filePath}`).toBe(false);
});
