import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that app/api/daily-book/route.ts does not directly import database client modules.
 * This enforces the architectural separation where route handlers should use services/repositories.
 */
test('test_no_direct_database_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const forbiddenImports = [
    '@prisma/client',
    '@/lib/prisma'
  ];

  const violations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        if (forbiddenImports.includes(importPath)) {
          violations.push(importPath);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the list of forbidden imports found in the file is empty.
  // The oracle FAILS if any unauthorized import is present.
  expect(
    violations,
    `Architectural violation: Forbidden database imports detected: ${violations.join(', ')}`
  ).toHaveLength(0);
});
