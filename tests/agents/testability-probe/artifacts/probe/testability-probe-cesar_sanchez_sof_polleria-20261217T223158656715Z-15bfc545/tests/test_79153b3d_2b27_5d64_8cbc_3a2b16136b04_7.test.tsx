import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: test_no_prisma_import_in_api_route
 * 
 * Ensures architectural boundary by verifying that app/api/leaves/route.ts
 * does not contain static imports of the Prisma client ('@/lib/prisma').
 * This enforces a strict separation between the API transport layer and 
 * the persistence layer, requiring services to be used instead.
 */
test('test_no_prisma_import_in_api_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT env var not set');
  }

  const filePath = path.join(repoRoot, 'app/api/leaves/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: ${filePath} not found`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let prismaImportFound = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detects: import { ... } from "@/lib/prisma"
        // Also captures variations like '@/lib/prisma' or "@/lib/prisma/"
        if (moduleSpecifier.text.includes('@/lib/prisma')) {
          prismaImportFound = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that the import must NOT exist.
  // We assert that prismaImportFound is false.
  // If the import exists, the test fails (indicating the violation persists).
  expect(prismaImportFound, 'Found forbidden direct Prisma import in app/api/leaves/route.ts').toBe(false);
});
