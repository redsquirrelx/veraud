import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifier for: b645d244-846f-5525-978c-74420ad55905
 * 
 * Strategy: Analyze the AST of 'getPresetRange' in dashboard-utils.ts.
 * The test fails if 'getPresetRange' signature is missing an optional 'now' (Date) parameter.
 * The test passes when the function signature includes an optional date parameter for DI.
 */
test('test_get_preset_range_signature_has_date_injection', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('dashboard-utils.ts', content, ts.ScriptTarget.Latest, true);

  let foundGetPresetRange = false;
  let hasDateInjection = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'getPresetRange') {
      foundGetPresetRange = true;
      
      // Check parameters: expected at least two (or one with the optional date)
      // Original signature: (preset: ...)
      // Desired signature: (preset: ..., now?: Date)
      const params = node.parameters;
      const hasDateParam = params.some(p => {
        const typeNode = p.type;
        return typeNode && typeNode.getText() === 'Date';
      });

      if (hasDateParam) {
        hasDateInjection = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundGetPresetRange) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found in source.');
  }

  // The assertion: The presence of a Date parameter enables dependency injection.
  // We FAIL if the condition persists (i.e., 'hasDateInjection' is false).
  expect(hasDateInjection, 'getPresetRange should accept an optional Date parameter for DI').toBe(true);
});
