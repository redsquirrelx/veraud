import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Prohibit direct prisma dependency in the route layer.
 * Target: app/api/cash-flow-statement/route.ts
 * 
 * Strategy: Parses the file AST and asserts that no import declaration 
 * references the forbidden module '@/lib/prisma'.
 */
test('test_no_direct_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const routePath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');
  
  if (!fs.existsSync(routePath)) {
    throw new Error(`Subject file not found: ${routePath}`);
  }

  const content = fs.readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    content,
    ts.ScriptTarget.Latest,
    true
  );

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the specific module path referenced in the architecture spec
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasForbiddenImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the condition (import exists) is ABSENT.
  // This fails when the import is present, satisfying the requirement 
  // that the oracle must FAIL when the unwanted condition persists.
  expect(hasForbiddenImport, `Found direct import of "@/lib/prisma" in ${routePath}`).toBe(false);
});
