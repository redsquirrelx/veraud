import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of heartbeat timer controllability in SSE route.
 * 
 * The original implementation uses a hard-coded global `setInterval` inside the 
 * `ReadableStream` constructor, which prevents test environments from 
 * controlling the heartbeat timing.
 * 
 * This test uses the TypeScript compiler API to inspect the AST of the controller.
 * It fails if a direct call to the global identifier `setInterval` is found 
 * within the route module.
 */
test('test_no_direct_set_interval_in_sse_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundDirectInterval = false;

  function visit(node: ts.Node) {
    // Look for CallExpressions
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Check if the expression is an identifier named 'setInterval'
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        // Confirm it is not shadowed by a variable definition in the scope
        // (Simplified check: checking for direct global usage)
        foundDirectInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundDirectInterval is true, the unwanted condition persists (FAIL).
  // The oracle asserts that the direct call is absent (PASS).
  expect(
    foundDirectInterval,
    "The SSE route still uses a hard-coded global 'setInterval'. Use an injectable timer service instead."
  ).toBe(false);
});
