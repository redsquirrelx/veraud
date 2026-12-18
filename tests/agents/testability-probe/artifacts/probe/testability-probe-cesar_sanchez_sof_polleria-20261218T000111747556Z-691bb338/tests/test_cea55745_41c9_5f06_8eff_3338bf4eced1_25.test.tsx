import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: cea55745-41c9-5f06-8eff-3338bf4eced1
 * 
 * Verifies that the GET handler in app/api/realtime/route.ts does not rely on 
 * direct calls to the global 'setInterval', which prevents dependency injection 
 * of timer-based schedules needed for non-flaky testing.
 */
test('test_no_hardcoded_set_interval', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('REPO ROOT NOT SET');

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundDirectSetInterval = false;

  function visit(node: ts.Node) {
    // Look for CallExpression involving 'setInterval'
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        foundDirectSetInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * ORACLE:
   * The condition is present (HEALTHY invariant violated) if 'setInterval' is called globally.
   * If foundDirectSetInterval is true, we must FAIL.
   */
  expect(foundDirectSetInterval, 
    'Found a direct call to global setInterval in app/api/realtime/route.ts. ' +
    'This prevents test-controllability. Please inject a timer/scheduler service.'
  ).toBe(false);
});
