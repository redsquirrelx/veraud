import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that the API route file app/api/leaves/route.ts does not directly
 * import or reference the Prisma client from '@/lib/prisma'.
 * 
 * This architectural check ensures that the API layer interacts with the
 * database only through service or repository abstractions.
 */
test('test_no_prisma_import_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File ${filePath} not found`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const forbiddenImport = '@/lib/prisma';
  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === forbiddenImport) {
        foundForbiddenImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The forbidden import must be absent (PASS when false)
  // If foundForbiddenImport is true, the test fails, signaling the architectural violation.
  expect(foundForbiddenImport, `Architectural violation: ${filePath} contains forbidden import of ${forbiddenImport}`).toBe(false);
});
