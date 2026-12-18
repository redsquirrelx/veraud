import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification check: Ensures that the API route layer (specifically app/api/accounts/route.ts)
 * does not import the database client directly from '@/lib/prisma'.
 * 
 * This enforces architectural boundaries by requiring data access to be proxied
 * through a service or repository layer rather than direct coupling.
 */
test('test_no_direct_prisma_import_in_routes', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const routePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  const content = fs.readFileSync(routePath, 'utf8');

  const sourceFile = ts.createSourceFile(
    'route.ts',
    content,
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for imports from '@/lib/prisma' or equivalents
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma')) {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting the absence of the prohibited import.
  // The test fails if a direct import is found, indicating a violation of 
  // the architectural dependency inversion policy.
  expect(hasPrismaImport, 'app/api/accounts/route.ts must not directly import @/lib/prisma').toBe(false);
});
