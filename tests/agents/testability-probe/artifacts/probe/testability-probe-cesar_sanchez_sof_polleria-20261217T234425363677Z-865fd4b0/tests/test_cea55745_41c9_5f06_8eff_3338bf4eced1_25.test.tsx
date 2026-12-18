import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module for detecting hardcoded 'setInterval' usage in app/api/realtime/route.ts.
 * 
 * The strategy uses the TypeScript compiler API to parse the source file and traverse the AST.
 * We seek CallExpression nodes where the expression is an identifier named 'setInterval'.
 * 
 * Passing this test ensures the removal of direct 'setInterval' calls, facilitating 
 * testability via dependency injection or a time-aware scheduler.
 */
test('test_no_hardcoded_set_interval', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundInterval = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      // Check for direct call to global setInterval(...)
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        foundInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundInterval is true, the test fails, confirming the hardcoded condition exists.
  // We expect it to be false for the code to be considered healthy.
  expect(foundInterval, 'Found direct hardcoded call to global setInterval in app/api/realtime/route.ts. Please inject a timer/scheduler service instead.').toBe(false);
});
