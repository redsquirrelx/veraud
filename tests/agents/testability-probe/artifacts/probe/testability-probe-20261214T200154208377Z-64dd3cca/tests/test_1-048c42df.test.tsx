import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification check: Ensures that the API route layer does not directly import
 * the Prisma client instance. This enforces the architectural separation between
 * the Route layer and the Persistence layer.
 * 
 * Target: app/api/journal-entries/route.ts
 * Prohibited: import { prisma } from "@/lib/prisma"
 */
test('test_no_direct_prisma_import_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/journal-entries/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject file not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundForbiddenImport = sourceFile.statements.some((node) => {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        const importClause = node.importClause;
        if (importClause && importClause.namedBindings && ts.isNamedImports(importClause.namedBindings)) {
          return importClause.namedBindings.elements.some(
            (element) => element.name.text === 'prisma'
          );
        }
      }
    }
    return false;
  });

  // The assertion passes when the forbidden import is ABSENT.
  // Fails if the import exists (preserving the violation detection).
  expect(foundForbiddenImport, 'API route must not directly import the prisma client instance from @/lib/prisma').toBe(false);
});
