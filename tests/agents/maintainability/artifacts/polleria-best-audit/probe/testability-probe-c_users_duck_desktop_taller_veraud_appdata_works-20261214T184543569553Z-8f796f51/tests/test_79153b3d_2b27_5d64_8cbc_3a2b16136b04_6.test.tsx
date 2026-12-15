import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of architectural boundary:
 * API routes (app/api/leaves/route.ts) must not import the prisma client instance directly.
 * Dependencies should be injected or handled via service layer abstractions.
 */
test('test_api_route_no_direct_prisma_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error('OBSOLETE_VERIFIER: File not found at expected path');
  }

  const sourceFile = ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const forbiddenImport = '@/lib/prisma';
  let foundForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (
        ts.isStringLiteral(moduleSpecifier) &&
        moduleSpecifier.text === forbiddenImport
      ) {
        foundForbiddenImport = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion passes if the forbidden import is ABSENT.
  // Fails if the import exists (the architectural violation).
  expect(
    foundForbiddenImport,
    `Architectural Violation: ${filePath} imports from ${forbiddenImport} directly, bypassing service layer abstraction.`
  ).toBe(false);
});
