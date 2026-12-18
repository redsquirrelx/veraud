import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure getPresetRange supports dependency injection of reference date.
 * The test parses the AST of dashboard-utils.ts to verify that getPresetRange 
 * accepts a second parameter (optional Date).
 */
test('test_get_preset_range_signature_allows_injection', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('dashboard-utils.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundFunction = false;
  let hasDateParameter = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'getPresetRange') {
      foundFunction = true;
      // Inspect parameters
      const params = node.parameters;
      // We expect at least 2 parameters: (preset, now?)
      if (params.length >= 2) {
        hasDateParameter = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found in target file.');
  }

  // The condition is that getPresetRange constructs new Date() internally 
  // WITHOUT an option to pass a custom reference date.
  // The oracle asserts that a second parameter (Date-like) IS present.
  expect(hasDateParameter, 'getPresetRange should accept an optional Date parameter for injection').toBe(true);
});
