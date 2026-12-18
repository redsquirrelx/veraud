import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint:
 * The file app/api/accounting-periods/route.ts must not import the persistence layer 
 * via '@/lib/prisma' as it should only interact via service layers.
 */
test('test_route_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const prismaImportIdentifier = '@/lib/prisma';
  let foundDirectPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      if (node.moduleSpecifier.text === prismaImportIdentifier) {
        foundDirectPrismaImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import IS ABSENT.
  // Fails if the direct import is found in the AST.
  expect(
    foundDirectPrismaImport,
    `Architectural violation: ${filePath} imports the persistence layer directly via ${prismaImportIdentifier}`
  ).toBe(false);
});
