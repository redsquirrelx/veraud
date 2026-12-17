import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: 19cb3766-4fa2-5d01-a4d6-5807e52e0412
 * 
 * Verifies that the 'app/api/balance-sheet/route.ts' file does not contain
 * a module-level import of the 'prisma' singleton from '@/lib/prisma'.
 * 
 * This ensures that database access is not hard-wired to the global instance,
 * which is a prerequisite for injecting test-specific database clients.
 */
test('test_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', content, ts.ScriptTarget.Latest, true);

  let hasDirectPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const pathValue = moduleSpecifier.text;
        
        // Checks for imports from the specific path identified in the finding
        if (pathValue === '@/lib/prisma') {
          // Verify if it imports the 'prisma' singleton
          if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
            const hasPrisma = node.importClause.namedBindings.elements.some(
              (spec) => spec.name.text === 'prisma'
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

  // Assertion: The unwanted condition (direct import of 'prisma' from '@/lib/prisma') 
  // must be ABSENT for the test to PASS.
  expect(hasDirectPrismaImport, 
    'Found direct module-level import of the global "prisma" singleton in app/api/balance-sheet/route.ts. ' +
    'This prevents injection of test-specific database mocks.'
  ).toBe(false);
});
