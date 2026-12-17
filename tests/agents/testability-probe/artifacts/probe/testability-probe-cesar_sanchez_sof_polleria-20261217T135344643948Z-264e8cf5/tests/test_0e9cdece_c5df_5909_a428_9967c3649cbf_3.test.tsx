import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification check for 0e9cdece-c5df-5909-a428-9967c3649cbf.
 * The API route layer (app/api/accounts/route.ts) must NOT directly import
 * or reference the prisma client instance to maintain architectural boundaries.
 */
test('test_route_layer_has_no_prisma_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounts/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasForbiddenImport = false;

  function visit(node: ts.Node) {
    // Check for explicit imports: import { prisma } from "@/lib/prisma"
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text === '@/lib/prisma') {
        hasForbiddenImport = true;
      }
    }
    
    // Check for direct usage of the 'prisma' identifier if it was imported via namespace/default
    // or if code manually references global/injected prisma instances.
    // The requirement explicitly calls out "references the prisma variable".
    if (ts.isIdentifier(node) && node.text === 'prisma') {
      // Filter out declaration sites and property accesses that might be valid
      // but strict enforcement of the finding is to ban the dependency entirely.
      hasForbiddenImport = true;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the condition (forbidden dependency) is ABSENT.
  // The oracle PASSES when hasForbiddenImport is false.
  expect(hasForbiddenImport, 'API route layer contains prohibited direct prisma dependency').toBe(false);
});
