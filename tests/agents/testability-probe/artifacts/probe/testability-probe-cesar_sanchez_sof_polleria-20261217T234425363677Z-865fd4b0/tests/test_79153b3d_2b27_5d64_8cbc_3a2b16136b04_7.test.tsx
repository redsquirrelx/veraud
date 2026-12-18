import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the API route 'app/api/leaves/route.ts' does not directly import
 * the Prisma client, enforcing architectural decoupling.
 * 
 * Fails if an import declaration for '@/lib/prisma' or 'prisma' exists.
 */
test('test_api_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Check for direct reference to the prisma lib
        if (importPath === '@/lib/prisma' || importPath.endsWith('/lib/prisma')) {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (direct Prisma import) must be ABSENT.
  // Fails if the import exists, signaling the architectural violation.
  expect(hasPrismaImport, 'API route must not import direct Prisma client from @/lib/prisma').toBe(false);
});
