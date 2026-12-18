import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Architectural Boundary Verifier:
 * Validates that 'app/api/accounts/route.ts' does not contain direct imports
 * from '@/lib/prisma'. This enforces the abstraction of database access
 * layers from API route handlers.
 */
test('test_api_route_no_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounts/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for direct dependency as specified in the finding
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is the presence of the import.
  // The oracle asserts the condition is ABSENT (HEALTHY).
  expect(hasPrismaImport, 'API route must not directly import @/lib/prisma').toBe(false);
});
