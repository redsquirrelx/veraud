import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verifies that the file app/api/accounting-periods/route.ts does not import 
 * the database client directly from "@/lib/prisma". 
 * 
 * Architectural boundary: The Route layer must delegate database operations 
 * to service layers to maintain separation of concerns.
 */
test('test_route_layer_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for "@/lib/prisma" as per the finding report
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (direct import of @/lib/prisma) must be ABSENT.
  // Fails if the import exists, indicating the architectural violation persists.
  expect(hasPrismaImport, 'app/api/accounting-periods/route.ts contains a forbidden import of "@/lib/prisma"').toBe(false);
});
