import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Enforce architectural boundary for app/api/journal-entries/[id]/route.ts.
 * The route layer must not import 'prisma' directly from '@/lib/prisma' as it violates
 * the domain/service layer isolation pattern.
 */
test('test_route_layer_avoids_direct_prisma_import', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/journal-entries/[id]/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const directPrismaImportDetected = sourceFile.statements.some((node) => {
    // Check for import declarations
    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (ts.isStringLiteral(moduleSpecifier)) {
        const importPath = moduleSpecifier.text;
        
        // Target: '@/lib/prisma'
        if (importPath === '@/lib/prisma') {
          // Verify if it imports the named 'prisma' export
          if (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
            return node.importClause.namedBindings.elements.some(
              (el) => el.name.text === 'prisma'
            );
          }
        }
      }
    }
    return false;
  });

  // ORACLE: The presence of the direct import constitutes a violation (FAIL).
  // The test passes only when the direct import is absent.
  expect(
    directPrismaImportDetected,
    'VIOLATION DETECTED: app/api/journal-entries/[id]/route.ts must not import { prisma } from "@/lib/prisma"'
  ).toBe(false);
});
