import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification for finding: b645d244-846f-5525-978c-74420ad55905
 * 
 * Verifies that the 'getPresetRange' function signature allows an optional 'now' parameter.
 * The test fails if 'getPresetRange' is found but lacks a parameter capable of 
 * accepting a Date or timestamp, indicating it is still tightly coupled to the system clock.
 */
test('test_get_preset_range_injection_seam', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/accounting/reports/dashboard/components/dashboard-utils.ts'
  );

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let foundFunction = false;
  let hasInjectionSeam = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'getPresetRange') {
      foundFunction = true;
      const params = node.parameters;
      
      // Check if at least one parameter exists and if it is optional or handles date
      // The requirement asks for an optional 'now' parameter.
      hasInjectionSeam = params.some(param => 
        param.questionToken !== undefined || 
        param.type?.getText().includes('Date') ||
        param.type?.getText().includes('number')
      );
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('Target function getPresetRange not found in dashboard-utils.ts');
  }

  // Assertion: The function MUST have an injection point (optional parameter).
  // This fails when the function is locked to the global scope.
  expect(hasInjectionSeam, 
    'getPresetRange should accept an optional "now" parameter to inject a custom date for testing.'
  ).toBe(true);
});
