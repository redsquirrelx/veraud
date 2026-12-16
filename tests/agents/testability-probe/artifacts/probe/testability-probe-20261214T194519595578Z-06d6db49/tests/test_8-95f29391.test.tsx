import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that 'app/api/executive-summary/route.ts' does not 
 * directly import '@/lib/prisma'. 
 * This enforces the architectural boundary by preventing the Route layer from 
 * binding to the database client directly.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routeFilePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');

  if (!fs.existsSync(routeFilePath)) {
    throw new Error(`Subject file not found: ${routeFilePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(routeFilePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const imports: string[] = [];
  
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        imports.push(moduleSpecifier.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition: imports containing '@/lib/prisma' are forbidden.
  const hasProhibitedImport = imports.some((imp) => imp === '@/lib/prisma');

  expect(
    hasProhibitedImport,
    'Violation: app/api/executive-summary/route.ts directly imports @/lib/prisma, bypassing the service layer.'
  ).toBe(false);
});
