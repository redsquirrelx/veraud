import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification for finding: da382520-8739-5a54-95d5-2ace59ade95c
 * 
 * Strategy: Analyze the AST of app/api/accounting/dashboard/route.ts to ensure that 
 * the module does not import '@/lib/prisma'.
 * 
 * The architectural boundary requires that API routes use service or domain layers 
 * for data access, rather than direct dependency on the Prisma client via the 
 * @/lib/prisma singleton.
 */
test('test_route_does_not_import_prisma_3', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Source file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const prismaImportDeclarations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detects @/lib/prisma or relative equivalents
        if (
          moduleSpecifier.text === '@/lib/prisma' ||
          moduleSpecifier.text.endsWith('/lib/prisma')
        ) {
          prismaImportDeclarations.push(moduleSpecifier.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The list of forbidden imports must be empty.
  // Fails if the dependency still exists.
  expect(
    prismaImportDeclarations,
    `Forbidden direct Prisma dependency found in route: ${prismaImportDeclarations.join(', ')}`
  ).toHaveLength(0);
});
