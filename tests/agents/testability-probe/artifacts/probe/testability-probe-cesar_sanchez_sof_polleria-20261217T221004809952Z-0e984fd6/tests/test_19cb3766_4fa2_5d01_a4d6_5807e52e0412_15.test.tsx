import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that app/api/balance-sheet/route.ts does not perform a direct module-level
 * import of the 'prisma' singleton from '@/lib/prisma'.
 * 
 * Direct imports of singletons couple the module to a specific global database connection,
 * preventing test isolation and dependency injection.
 */
test('test_no_direct_prisma_import', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      // Check for 'import { prisma } from "@/lib/prisma"' or similar paths
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        if (importPath.includes('@/lib/prisma') || importPath.endsWith('/lib/prisma')) {
          // Confirm if the import clause contains 'prisma'
          const importClause = node.importClause;
          if (importClause?.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
            const hasPrisma = importClause.namedBindings.elements.some(
              (e) => e.name.text === 'prisma'
            );
            if (hasPrisma) {
              hasDirectPrismaImport = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the direct import is ABSENT (HEALTHY state).
  // If the import is found, the test FAILS.
  expect(
    hasDirectPrismaImport,
    'Found direct import of "prisma" singleton from @/lib/prisma. Injectable dependency expected.'
  ).toBe(false);
});
