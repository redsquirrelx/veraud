import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification check: Ensures that 'app/api/accounts/route.ts' does not import
 * 'prisma' directly from '@/lib/prisma'.
 * 
 * Architectural boundary enforcement requires the Route layer to interact with
 * the database only through intermediate services or repositories.
 */
test('test_no_direct_prisma_dependency_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounts/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  let foundImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detect imports from '@/lib/prisma'
        if (moduleSpecifier.text === '@/lib/prisma') {
          const importClause = node.importClause;
          if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
            const hasPrisma = importClause.namedBindings.elements.some(
              (element) => element.name.text === 'prisma'
            );
            if (hasPrisma) {
              foundImport = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import is NOT present.
  // Fails if the direct dependency still exists.
  expect(foundImport, 'Violation: Found direct import of { prisma } from "@/lib/prisma" in app/api/accounts/route.ts').toBe(false);
});
