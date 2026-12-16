import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that app/api/journal-entries/[id]/route.ts does not contain direct imports 
 * from '@/lib/prisma' to enforce the architectural boundary between the Route layer 
 * and the database access layer.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app', 'api', 'journal-entries', '[id]', 'route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  const forbiddenImport = '@\/lib\/prisma';
  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        // Match standard import or alias imports defined in project structure
        if (importPath === '@/lib/prisma' || importPath.endsWith('/lib/prisma')) {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts HEALTHY (absence of the import).
  // If the import is present, the test fails, signaling the architectural violation.
  expect(
    hasForbiddenImport,
    `Architectural violation: Found forbidden direct import of prisma client in ${filePath}`
  ).toBe(false);
});
