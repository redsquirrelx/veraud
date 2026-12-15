import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification of architectural constraint: API routes must not import 
 * the database client directly (e.g., @/lib/prisma).
 * 
 * This test parses the AST of the target file to ensure no top-level 
 * import declaration references the prohibited module path.
 */
test('test_no_direct_prisma_import_in_route_2', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'orders', 'route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file ${filePath} not found`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const prohibitedModules = ['@/lib/prisma', '@/lib/prisma.js'];

  let foundProhibitedImport = false;
  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (prohibitedModules.includes(moduleSpecifier.text)) {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the import exists, the assertion fails, signaling that the
  // architectural violation (direct coupling) persists.
  expect(foundProhibitedImport, `Prohibited direct import of prisma client found in ${filePath}`).toBe(false);
});
