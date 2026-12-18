import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: 95f29391-1da6-5d71-a3e1-aaa2bc43bf00
 * Constraint: The Route layer (app/api/executive-summary/route.ts) 
 * must not import 'prisma' from '@/lib/prisma'.
 * 
 * This test uses the TypeScript compiler API to parse the AST of the target route
 * and ensures no ImportDeclaration resolves to the forbidden path.
 */
test('test_route_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Check for imports from "@/lib/prisma" or local variations
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma')) {
          // Check if it specifically imports the prisma instance
          if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
            const isPrismaImported = node.importClause.namedBindings.elements.some(
              (el) => el.name.text === 'prisma'
            );
            if (isPrismaImported) {
              hasForbiddenImport = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: Fail if the forbidden import is present.
  // PASS when the condition is absent (refactored).
  expect(hasForbiddenImport, 'Found prohibited import { prisma } from "@/lib/prisma" in route layer').toBe(false);
});
