import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification for finding 19cb3766-4fa2-5d01-a4d6-5807e52e0412.
 * Ensures 'app/api/balance-sheet/route.ts' does not contain a hard-coded
 * import of the 'prisma' singleton from '@/lib/prisma'.
 */
test('test_no_prisma_singleton_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'balance-sheet', 'route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        const importClause = node.importClause;
        if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          const hasPrisma = importClause.namedBindings.elements.some(
            (e) => e.name.text === 'prisma'
          );
          if (hasPrisma) {
            hasPrismaImport = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that the hardcoded import MUST NOT exist.
  // We expect hasPrismaImport to be false for a healthy state.
  expect(hasPrismaImport, 'Found hardcoded import of prisma singleton from @/lib/prisma in app/api/balance-sheet/route.ts').toBe(false);
});
