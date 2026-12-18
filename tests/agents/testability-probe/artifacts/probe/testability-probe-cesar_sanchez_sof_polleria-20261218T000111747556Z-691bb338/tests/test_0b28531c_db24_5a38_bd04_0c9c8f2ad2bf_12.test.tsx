import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability for todayIsoUtc in app/api/balance-sheet/route.ts.
 * The oracle checks the function signature of todayIsoUtc via AST.
 * An acceptable interface should accept an optional 'date' parameter to allow 
 * deterministic overrides, replacing the hardcoded 'new Date()'.
 * 
 * If todayIsoUtc takes parameters (e.g., date?: Date), this test PASSES.
 * If todayIsoUtc takes 0 parameters, it is coupled to the wall-clock and this test FAILS.
 */
test('test_today_iso_utc_is_controllable', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app', 'api', 'balance-sheet', 'route.ts');
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);

  let isControllable = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      // Check parameters: if length > 0, it is considered controllable.
      if (node.parameters.length > 0) {
        isControllable = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: Fail if the function signature remains parameterless
  expect(
    isControllable, 
    'todayIsoUtc in app/api/balance-sheet/route.ts must accept at least one parameter (e.g., an optional date) to avoid coupling to the global wall-clock.'
  ).toBe(true);
});
