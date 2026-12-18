import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that app/api/executive-summary/route.ts does not directly import the prisma client.
 * The architectural rule prohibits the Route layer from accessing the persistence layer directly.
 * 
 * This test parses the source file as an AST and searches for ImportDeclarations 
 * that target '@/lib/prisma'.
 */
test('test_route_does_not_import_prisma_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const filePath = path.join(repoRoot, 'app', 'api', 'executive-summary', 'route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let importsPrisma = false;

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        if (moduleSpecifier.text === '@/lib/prisma') {
          importsPrisma = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (direct prisma import) must be absent.
  // The test PASSES when importsPrisma is false, and FAILS when true.
  expect(importsPrisma, 'Found prohibited import of @/lib/prisma in app/api/executive-summary/route.ts').toBe(false);
});
