import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification: Enforce architectural isolation of Prisma client in API routes.
 * The Route layer (app/api/journal-entries/[id]/route.ts) MUST NOT import prisma from "@/lib/prisma".
 * This test uses the TypeScript Compiler API to parse the file AST and ensure
 * that no ImportDeclaration matches the prohibited module source.
 */
test('test_route_layer_does_not_import_prisma', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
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
        // Checking for @/lib/prisma imports, which bypass domain/service layers
        if (moduleSpecifier.text === '@/lib/prisma') {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import IS ABSENT.
  // Fails if the import exists (denounced condition present).
  expect(
    foundProhibitedImport,
    'Architectural violation: app/api/journal-entries/[id]/route.ts must not import from "@/lib/prisma"'
  ).toBe(false);
});
