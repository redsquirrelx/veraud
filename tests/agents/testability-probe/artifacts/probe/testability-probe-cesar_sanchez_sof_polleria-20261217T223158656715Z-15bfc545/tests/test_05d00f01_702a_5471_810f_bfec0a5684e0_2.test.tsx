import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that the route layer does not directly import the Prisma client.
 * Architectural constraints require database logic to be encapsulated in services/repositories.
 * 
 * Target: app/api/cash-flow-statement/route.ts
 * Condition: Prohibit 'import { prisma } from "@/lib/prisma"'
 */
test('test_route_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${routePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(routePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundPrismaImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        // Confirm it imports the named export 'prisma'
        if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
          return node.importClause.namedBindings.elements.some(
            (e) => e.name.text === 'prisma'
          );
        }
      }
    }
    return false;
  });

  // The oracle asserts the HEALTHY invariant: NO import of @/lib/prisma should exist.
  // This fails when the unwanted condition persists (import found) and passes when absent.
  expect(foundPrismaImport, 'Route layer must not import prisma directly from @/lib/prisma').toBe(false);
});
