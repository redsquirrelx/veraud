import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of getPresetRange dependency injection support.
 * The function must accept an optional date parameter (e.g., 'now?: Date') 
 * instead of relying exclusively on the internal 'new Date()' constructor.
 * 
 * We use the TypeScript Compiler API to inspect the AST of the target function.
 */

test('test_get_preset_range_is_injectable', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'dashboard-utils.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundFunction = false;
  let hasOptionalDateParam = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'getPresetRange') {
      foundFunction = true;
      const params = node.parameters;
      
      // Check if there is more than 1 parameter, or if the single parameter is not just the preset
      // Our target criterion is that it accepts a 'now' parameter (or similar).
      // We look for any parameter that could represent a Date or a timestamp injection.
      for (const param of params) {
        const paramName = param.name.getText();
        if (paramName === 'now') {
          hasOptionalDateParam = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found in source.');
  }

  // The condition persists if the function signature lacks an injectable 'now' parameter.
  // We assert that the parameter MUST exist to pass the test.
  expect(
    hasOptionalDateParam,
    "The function 'getPresetRange' must accept an optional 'now' parameter to allow dependency injection."
  ).toBe(true);
});
