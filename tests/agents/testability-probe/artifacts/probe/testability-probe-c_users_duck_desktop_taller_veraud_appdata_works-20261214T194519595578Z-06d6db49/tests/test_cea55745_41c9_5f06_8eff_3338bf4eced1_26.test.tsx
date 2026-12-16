import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: cea55745-41c9-5f06-8eff-3338bf4eced1
 * 
 * Verifies that the 'app/api/realtime/route.ts' module does not contain direct
 * calls to the global 'setInterval' function. The presence of 'setInterval'
 * indicates a lack of injectable timing control, making the heartbeat logic
 * non-deterministic for testing purposes.
 */
test('test_no_hardcoded_set_interval', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasSetInterval = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      // Look for a direct 'setInterval(...)' call
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        hasSetInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that 'setInterval' must NOT be present.
  // Fails if found (uncontrollable timer).
  // Passes if absent (indicates migration to injected timer/scheduler).
  expect(hasSetInterval, 'Found hardcoded global setInterval. Please inject a timer service or scheduler.').toBe(false);
});
