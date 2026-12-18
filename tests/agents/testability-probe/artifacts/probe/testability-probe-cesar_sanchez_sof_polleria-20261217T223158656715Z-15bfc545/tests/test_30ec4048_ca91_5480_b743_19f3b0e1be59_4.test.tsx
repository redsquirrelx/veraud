import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as ts from 'typescript';

/**
 * Verification of Architectural Layer Isolation:
 * The API route layer (app/api/journal-entries/[id]/route.ts) is prohibited from 
 * importing the Prisma client directly. This test enforces that rule by inspecting 
 * the AST of the source file for any ImportDeclaration targeting '@/lib/prisma'.
 */
test('test_route_layer_prisma_import_restriction', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Source file not found at ${filePath}`);
  }

  const sourceContent = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceContent, ts.ScriptTarget.Latest, true);

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts the HEALTHY state: NO import found.
  // Fails if the import exists (denounced condition persists).
  expect(hasPrismaImport, `Architectural violation: ${filePath} imports @/lib/prisma`).toBe(false);
});
