import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: probe-002
 * Checks for direct dependency on @/lib/prisma in API routes.
 * Failing this test implies the file app/api/cash-flow-statement/route.ts
 * contains an import statement referencing @/lib/prisma, which violates 
 * the architectural separation between the Route and Data/Persistence layers.
 */
test('test_no_prisma_import_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app', 'api', 'cash-flow-statement', 'route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  const prismaImports: string[] = [];

  // Traverses the AST looking for ImportDeclaration nodes
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check if the import path matches @/lib/prisma
        if (moduleSpecifier.text === '@/lib/prisma') {
          prismaImports.push(moduleSpecifier.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The list of direct prisma imports should be empty.
  // Fails if the import exists.
  expect(
    prismaImports,
    `Architectural violation detected: ${filePath} imports @/lib/prisma directly.`
  ).toHaveLength(0);
});
