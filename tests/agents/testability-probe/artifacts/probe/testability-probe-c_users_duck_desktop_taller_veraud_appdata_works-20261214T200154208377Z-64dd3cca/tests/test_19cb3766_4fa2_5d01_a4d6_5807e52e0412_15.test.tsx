import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verifies that the file 'app/api/balance-sheet/route.ts' does not contain
 * a direct module-level import of the 'prisma' singleton from '@/lib/prisma'.
 * 
 * This is a structural check intended to enforce architectural patterns that
 * support dependency injection (e.g., passing a database client rather than
 * importing a global instance).
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'balance-sheet', 'route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectPrismaImport = false;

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
            hasDirectPrismaImport = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion FAILS when the forbidden direct import exists (unhealthy condition).
  // It PASSES only when the singleton import is removed.
  expect(
    hasDirectPrismaImport,
    'Found direct import of { prisma } from "@/lib/prisma". Please refactor to inject the database client.'
  ).toBe(false);
});
