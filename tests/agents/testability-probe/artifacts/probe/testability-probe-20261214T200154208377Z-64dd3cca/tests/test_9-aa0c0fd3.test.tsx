import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that app/api/daily-book/route.ts does not directly import the prisma client
 * from "@/lib/prisma". 
 * 
 * This architectural constraint ensures that API routes are decoupled from direct
 * database access, enforcing the use of service/repository layers.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasDirectPrismaImport = false;

  // Inspect import declarations for the specific path "@/lib/prisma"
  sourceFile.statements.forEach((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasDirectPrismaImport = true;
        }
      }
    }
  });

  // The condition is satisfied (HEALTHY) when the illegal import is ABSENT.
  // Fails if the import exists.
  expect(
    hasDirectPrismaImport, 
    'Found direct import of "@/lib/prisma" in app/api/daily-book/route.ts, violating architectural boundary'
  ).toBe(false);
});
