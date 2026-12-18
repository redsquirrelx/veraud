import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verifies that the file app/api/leaves/route.ts does not contain direct imports 
 * from '@/lib/prisma'. This enforces the architectural rule that API routes 
 * should interact with service/repository layers rather than the ORM directly.
 */
test('test_no_prisma_import_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const routePath = path.join(repoRoot, 'app/api/leaves/route.ts');

  if (!fs.existsSync(routePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File ${routePath} not found.`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(routePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundIllegalImport = sourceFile.statements.some(node => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // Assertion: Fail if the illegal import exists. 
  // Pass when the import is removed/refactored.
  expect(
    foundIllegalImport,
    'Architectural violation: app/api/leaves/route.ts contains a forbidden direct import of "@/lib/prisma"'
  ).toBe(false);
});
