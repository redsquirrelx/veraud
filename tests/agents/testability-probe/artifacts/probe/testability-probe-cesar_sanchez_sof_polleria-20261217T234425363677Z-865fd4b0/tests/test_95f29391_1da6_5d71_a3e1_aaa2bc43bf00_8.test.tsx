import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module to ensure app/api/executive-summary/route.ts
 * does not directly import @/lib/prisma.
 * 
 * This test statically analyzes the source code to confirm the 
 * architectural boundary violation is absent.
 */
test('test_route_no_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`Subject file not found: ${routePath}`);
  }

  const sourceContent = fs.readFileSync(routePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceContent,
    ts.ScriptTarget.Latest,
    true
  );

  const importedPaths: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        importedPaths.push(moduleSpecifier.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that '@/lib/prisma' MUST NOT be imported.
  // We assert that the array of imports does not contain the prohibited path.
  const hasProhibitedImport = importedPaths.includes('@/lib/prisma');
  
  expect(
    hasProhibitedImport, 
    `Found prohibited import '@/lib/prisma' in ${routePath}`
  ).toBe(false);
});
