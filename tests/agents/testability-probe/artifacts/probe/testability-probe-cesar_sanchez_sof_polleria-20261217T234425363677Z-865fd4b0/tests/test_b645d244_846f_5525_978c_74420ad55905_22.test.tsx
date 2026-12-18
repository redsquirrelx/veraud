import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of 'getPresetRange' controllability.
 * The function currently constructs 'new Date()' internally, which inhibits
 * deterministic testing. This verifier uses the TypeScript Compiler API to
 * ensure the function signature has evolved to accept an optional 'now'
 * parameter (or equivalent DI mechanism) that allows dependency injection.
 */
test('test_get_preset_range_controllability', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/accounting/reports/dashboard/components/dashboard-utils.ts'
  );

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let foundFunction = false;
  let hasInjectedParameter = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'getPresetRange') {
      foundFunction = true;
      const parameters = node.parameters;
      
      // Check if there is more than one parameter or if the parameter is not just the preset
      // We expect an optional 'now' parameter to be added.
      // E.g., (preset: ..., now?: Date)
      hasInjectedParameter = parameters.some(p => 
        p.name.getText() === 'now' || 
        (p.type && p.type.getText().includes('Date'))
      );
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found in source.');
  }

  // The assertion FAILS when the function still relies solely on hardcoded 'new Date()'
  // and lacks a test-injectable parameter.
  expect(hasInjectedParameter, 
    "getPresetRange must accept an injectable 'now' parameter to allow deterministic testing of historical ranges."
  ).toBe(true);
});
