import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding 79153b3d-2b27-5d64-8cbc-3a2b16136b04.
 * Checks that app/api/leaves/route.ts does not import the database client directly
 * from '@/lib/prisma', ensuring adherence to the architectural abstraction layer.
 */
test('test_api_route_no_direct_prisma_import_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File ${filePath} not found`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  let prismaImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Match both exact path and alias path
        if (importPath === '@/lib/prisma' || importPath.endsWith('/lib/prisma')) {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition persists if prismaImportFound is true.
  // The oracle asserts HEALTHY (prismaImportFound === false).
  expect(prismaImportFound, 'Forbidden direct import of "@/lib/prisma" detected in app/api/leaves/route.ts').toBe(false);
});
