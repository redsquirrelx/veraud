import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of the heartbeat mechanism in app/api/realtime/route.ts.
 * The test checks for the presence of hardcoded 'setInterval' calls, which
 * prevent dependency injection of a test-aware scheduler.
 * 
 * ASSERTION: The code must NOT contain a direct call to 'setInterval'.
 * A PASSing state means the code has been refactored to use an injected 
 * timer or an alternative abstraction that allows control.
 */
test('test_no_direct_set_interval_in_realtime_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundSetInterval = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      // Check for direct calls to global 'setInterval'
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        foundSetInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundSetInterval is true, the unwanted condition persists (FAIL).
  // The assertion succeeds when the condition is ABSENT.
  expect(foundSetInterval, 'Direct usage of global setInterval detected in app/api/realtime/route.ts').toBe(false);
});
