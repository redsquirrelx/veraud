import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verify that app/api/accounts/route.ts does not directly import the prisma client.
 * This enforces the architectural boundary defined in the project specifications,
 * ensuring the API layer depends on a service or repository abstraction instead.
 */
test('test_route_layer_does_not_import_prisma', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf8');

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
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detects: import { prisma } from "@/lib/prisma" or similar variations
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma')) {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import is ABSENT.
  // Fails if the import is found (the condition persists).
  expect(
    hasPrismaImport,
    'Violation: app/api/accounts/route.ts imports @/lib/prisma directly. Refactor to use a service/repository layer.'
  ).toBe(false);
});
