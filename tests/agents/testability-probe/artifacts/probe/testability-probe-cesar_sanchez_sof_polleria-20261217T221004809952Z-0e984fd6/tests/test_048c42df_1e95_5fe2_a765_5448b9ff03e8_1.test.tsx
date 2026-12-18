import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of architectural constraint:
 * API routes (like app/api/journal-entries/route.ts) MUST NOT directly import the Prisma client.
 * This ensures the route layer remains decoupled from the persistence implementation.
 */
test('test_route_does_not_import_prisma', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const prismaImports: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct imports of the database instance
        // Commonly '@/lib/prisma' or equivalent relative path
        if (moduleSpecifier.text.includes('@/lib/prisma')) {
          prismaImports.push(moduleSpecifier.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * ORACLE: The presence of a direct import from "@/lib/prisma" is a failure.
   * A successful test indicates no such dependency was found in the AST.
   */
  expect(
    prismaImports,
    `Prohibited direct import found in route file: ${prismaImports.join(', ')}`
  ).toHaveLength(0);
});
