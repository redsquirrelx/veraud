import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural boundary for Prisma usage.
 * The file app/api/cash-flow-statement/route.ts must not contain an explicit 
 * import statement referencing the internal @/lib/prisma module, 
 * as it violates the separation of concerns between the API layer and the 
 * persistence/data access layer.
 */
test('test_no_prisma_import_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/cash-flow-statement/route.ts');
  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasRestrictedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for the specific violation: import { ... } from "@/lib/prisma"
        // Also catching variations like import * as ... or default imports
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasRestrictedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion passes if the forbidden import is NOT found (HEALTHY state).
  // If the import exists, the test fails, signaling the architectural violation.
  expect(hasRestrictedImport, 'Found forbidden import of @/lib/prisma in app/api/cash-flow-statement/route.ts').toBe(false);
});
