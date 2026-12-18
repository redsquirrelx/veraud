import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the route layer does not directly import the Prisma client.
 * Architectural guidelines mandate the use of service/repository layers to 
 * prevent direct coupling between API routes and the database client.
 * 
 * This test fails if 'import { ... } from "@/lib/prisma"' is found in the target file.
 */
test('test_route_layer_no_direct_prisma_access', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const routePath = path.join(repoRoot, 'app/api/daily-book/route.ts');
  const sourceCode = fs.readFileSync(routePath, 'utf8');
  
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasPrismaImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for "@/lib/prisma" or any path leading to the direct prisma client
        if (moduleSpecifier.text.includes('@/lib/prisma')) {
          hasPrismaImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the import exists, the assertion fails (unwanted condition is present).
  // If the import has been removed, the assertion passes.
  expect(hasPrismaImport, 'Direct import of @/lib/prisma found in app/api/daily-book/route.ts').toBe(false);
});
