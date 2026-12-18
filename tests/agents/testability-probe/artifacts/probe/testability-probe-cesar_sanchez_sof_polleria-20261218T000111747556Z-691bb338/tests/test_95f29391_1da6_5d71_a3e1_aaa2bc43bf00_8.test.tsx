import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that the Route layer (specifically app/api/executive-summary/route.ts)
 * does not import the direct Prisma client from "@/lib/prisma". 
 * 
 * This test uses the TypeScript compiler API to parse the source and examine import declarations,
 * ensuring architectural boundary compliance.
 */
test('test_route_layer_does_not_import_prisma_3', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const illegalImports: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Check for the specific prohibited import path
        if (importPath === '@/lib/prisma') {
          illegalImports.push(importPath);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If illegalImports contains any items, the architectural boundary has been breached.
  // The test expects the length to be 0 for a HEALTHY state.
  expect(illegalImports, `Found direct import of "@/lib/prisma" in app/api/executive-summary/route.ts`).toHaveLength(0);
});
