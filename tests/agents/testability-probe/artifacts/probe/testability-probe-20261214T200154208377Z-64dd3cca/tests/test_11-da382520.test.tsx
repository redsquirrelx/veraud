import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Ensure app/api/accounting/dashboard/route.ts does not directly 
 * import @/lib/prisma to maintain architectural boundaries (Service Layer pattern).
 */
test('test_route_does_not_import_prisma_3', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting/dashboard/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const importViolations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Identify imports that resolve to @/lib/prisma
        // Normalize for both absolute alias and relative paths if necessary
        if (importPath === '@/lib/prisma' || importPath.endsWith('/lib/prisma')) {
          importViolations.push(importPath);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: Import list must be empty.
  // The oracle fails if the prohibited dependency is present.
  expect(
    importViolations, 
    `Architectural violation: Route layer imports Prisma directly: ${importViolations.join(', ')}`
  ).toHaveLength(0);
});
