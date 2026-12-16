import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that 'getPresetRange' in 'dashboard-utils.ts' is parameterized to accept a 'now' Date argument,
 * preventing hard-coded reliance on the system clock.
 * 
 * Fails if 'getPresetRange' has exactly one parameter (preset), indicating the lack of an injection seam.
 */
test('test_get_preset_range_is_parameterized', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const filePath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('dashboard-utils.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let found = false;
  
  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'getPresetRange') {
      found = true;
      const params = node.parameters;
      
      // The requirement is to verify the function accepts an optional parameter.
      // If the parameter count is 1, it's only accepting 'preset'.
      // If it's > 1, it has the injection parameter.
      const isParameterized = params.length > 1;

      expect(isParameterized, 'getPresetRange should accept an optional "now" Date parameter to allow injection').toBe(true);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  
  if (!found) {
    throw new Error('OBSOLETE_VERIFIER: getPresetRange function not found in source');
  }
});
