import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Check if getPresetRange supports dependency injection of a 'now' date.
 * The hardcoded condition is the reliance on 'new Date()' inside the function scope.
 * The remediation is the addition of an optional 'now' parameter (Date type).
 */
test('test_get_preset_range_dependency_injection', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile('dashboard-utils.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundGetPresetRange = false;
  let hasInjectedParameter = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'getPresetRange') {
      foundGetPresetRange = true;
      
      // Check parameters: look for a parameter that could represent a date injection
      // The requirement is that it shouldn't rely solely on an internal 'new Date()'
      const params = node.parameters;
      const hasDateParam = params.some(p => {
        const type = p.type?.getText();
        return type === 'Date' || type === 'number';
      });

      hasInjectedParameter = hasDateParam;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundGetPresetRange) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found');
  }

  // If hasInjectedParameter is true, the remediation is applied and the test PASSES.
  // If false, the code still relies on hardcoded 'new Date()', the test FAILS.
  expect(hasInjectedParameter, 'getPresetRange should accept a Date parameter for dependency injection').toBe(true);
});
