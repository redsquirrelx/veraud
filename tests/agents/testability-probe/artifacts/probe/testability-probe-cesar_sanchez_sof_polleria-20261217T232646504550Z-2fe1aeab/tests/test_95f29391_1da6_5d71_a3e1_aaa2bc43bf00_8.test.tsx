import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: Ensure no direct import of '@/lib/prisma' in the Route layer.
 * 
 * Architectural layering prohibits the Route layer (app/api/**) from importing 
 * the database client directly, as it bypasses the service/repository abstraction.
 */
test('test_no_direct_prisma_import_in_route_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/executive-summary/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasProhibitedImport = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        // Detects: import { ... } from "@/lib/prisma"
        if (moduleSpecifier.text === '@/lib/prisma') {
          hasProhibitedImport = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the prohibited import is ABSENT.
  // It fails if the import is found (current violation baseline).
  expect(hasProhibitedImport, `Prohibited import '@/lib/prisma' found in ${filePath}`).toBe(false);
});
