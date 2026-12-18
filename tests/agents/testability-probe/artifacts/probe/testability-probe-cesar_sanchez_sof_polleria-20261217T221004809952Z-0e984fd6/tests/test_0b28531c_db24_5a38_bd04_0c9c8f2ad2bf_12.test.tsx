import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of the 'todayIsoUtc' function in app/api/balance-sheet/route.ts.
 * The finding requires the function to be injectable (e.g., accepting a date parameter).
 * This test asserts that the function definition signature now includes at least one parameter,
 * ending the hardcoded dependency on 'new Date()'.
 */
test('test_today_iso_utc_is_injectable', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let found = false;
  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      found = true;
      // If the function has parameters, it is considered injectable.
      // The original flaw was 0 parameters: () => string.
      const hasParameters = node.parameters.length > 0;
      
      // Oracle: Pass if it has parameters (injectable), Fail if it remains hardcoded (0 parameters).
      expect(hasParameters, 'todayIsoUtc must accept at least one parameter to be testable').toBe(true);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!found) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function not found in app/api/balance-sheet/route.ts');
  }
});
