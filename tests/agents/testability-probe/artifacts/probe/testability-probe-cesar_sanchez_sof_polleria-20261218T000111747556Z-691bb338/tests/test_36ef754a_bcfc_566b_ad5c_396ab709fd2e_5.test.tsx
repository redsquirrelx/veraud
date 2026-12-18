import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural constraint:
 * The route file app/api/accounting-periods/route.ts must not import '@/lib/prisma'.
 * Direct dependency on Prisma in the Route layer violates the service-oriented 
 * boundary, which requires interaction via the service layer.
 */
test('test_route_layer_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routeFilePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');

  if (!fs.existsSync(routeFilePath)) {
    throw new Error(`Subject file not found: ${routeFilePath}`);
  }

  const sourceCode = fs.readFileSync(routeFilePath, 'utf-8');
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
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct dependency on the prisma client entry point
        if (moduleSpecifier.text === '@/lib/prisma') {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if the prohibited import is present, satisfying the oracle condition.
  expect(
    prismaImportFound,
    'Violation: app/api/accounting-periods/route.ts imports @/lib/prisma directly. Expected access only via service layer.'
  ).toBe(false);
});
