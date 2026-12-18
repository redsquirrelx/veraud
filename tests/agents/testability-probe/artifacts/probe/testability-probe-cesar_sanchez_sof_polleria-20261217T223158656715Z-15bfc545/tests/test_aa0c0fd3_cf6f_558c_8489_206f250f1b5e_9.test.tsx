import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that app/api/daily-book/route.ts does not import 
 * the database client from "@/lib/prisma", maintaining architectural layers.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Subject file missing at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const prismaImportFound = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        return moduleSpecifier.text === '@/lib/prisma';
      }
    }
    return false;
  });

  // The oracle: FAILS if the unwanted import exists, PASSES when absent.
  expect(
    prismaImportFound,
    'Violation: app/api/daily-book/route.ts must not import prisma directly from @/lib/prisma'
  ).toBe(false);
});
