import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification: Ensure API route 'app/api/journal-entries/route.ts' does not 
 * directly import the Prisma client instance from '@/lib/prisma'.
 * 
 * Strategy: Parse the source file using the TypeScript compiler API to 
 * traverse import declarations and identify prohibited module specifiers.
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const targetPath = path.join(repoRoot, 'app/api/journal-entries/route.ts');

  if (!fs.existsSync(targetPath)) {
    throw new Error(`Subject file not found: ${targetPath}`);
  }

  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import is ABSENT.
  // If found, the assertion fails, indicating a violation of architectural boundaries.
  expect(
    foundProhibitedImport,
    'Violation: app/api/journal-entries/route.ts imports from @/lib/prisma. Refactor to use a service/repository layer.'
  ).toBe(false);
});
