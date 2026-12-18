import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Ensure that app/api/accounting/dashboard/route.ts does not 
 * directly import the Prisma client instance (@/lib/prisma).
 * 
 * The constraint is enforced by checking the AST for ImportDeclarations that
 * specify the module specifier "@/lib/prisma".
 */
test('test_no_prisma_import_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (
        ts.isStringLiteral(moduleSpecifier) &&
        (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma'))
      ) {
        hasPrismaImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (importing Prisma directly) must be absent.
  // Fails if found, satisfying the oracle requirement.
  expect(
    hasPrismaImport,
    'Violation: app/api/accounting/dashboard/route.ts should not import @/lib/prisma. Use a service/domain layer instead.'
  ).toBe(false);
});
