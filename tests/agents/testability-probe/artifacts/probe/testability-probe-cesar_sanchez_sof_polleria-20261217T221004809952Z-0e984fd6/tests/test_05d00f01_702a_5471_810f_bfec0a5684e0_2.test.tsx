import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural constraint: Route handlers must not import Prisma directly.
 * 
 * This test uses the TypeScript Compiler API to traverse the AST of the target file.
 * It searches for import declarations that resolve to the specific internal path '@/lib/prisma'.
 * The test fails if such an import is found, enforcing the decoupling of API routes
 * from the persistence layer.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking if the import points to the prohibited lib/prisma location
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting the absence of the prohibited import
  // Fails if the architectural violation exists
  expect(
    hasPrismaImport, 
    `Architectural violation: app/api/cash-flow-statement/route.ts imports from @/lib/prisma, which is prohibited.`
  ).toBe(false);
});
