import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of architectural boundaries:
 * The route layer (app/api/accounting/dashboard/route.ts) must NOT import
 * the Prisma client instance directly from "@/lib/prisma".
 * 
 * This test uses the TypeScript Compiler API to analyze the AST of the target
 * file, ensuring that no import declaration matches the prohibited path.
 */
test('test_route_no_prisma_import_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'accounting', 'dashboard', 'route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Checking for imports from "@/lib/prisma" or relative variants
        // that point to the prohibited database access layer.
        if (moduleSpecifier.text === '@/lib/prisma' || moduleSpecifier.text.endsWith('/lib/prisma')) {
          foundProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import IS ABSENT.
  // Fails if the import exists (denounced condition persists).
  expect(foundProhibitedImport, 'Architectural violation: route.ts imports @/lib/prisma directly').toBe(false);
});
