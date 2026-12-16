import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that the heartbeat interval in `app/api/realtime/route.ts` does not
 * use the ambient `Date.now()` directly, which hinders testability.
 * 
 * Strategy:
 * Parses the target file into an AST and traverses it to find the setInterval callback.
 * It asserts that the callback body does NOT contain a PropertyAccessExpression
 * referencing 'Date.now()'.
 */
test('test_no_ambient_date_now_in_heartbeat', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('Environment variable TALLERCITO_REPO_ROOT is required');
  }

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let foundHeartbeat = false;
  let usesDateNow = false;

  function visit(node: ts.Node) {
    // Look for the setInterval call
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'setInterval') {
      const callback = node.arguments[0];
      if (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback)) {
        foundHeartbeat = true;
        
        // Scan the body of the heartbeat for Date.now()
        const scanBody = (n: ts.Node) => {
          if (
            ts.isPropertyAccessExpression(n) &&
            ts.isIdentifier(n.expression) &&
            n.expression.text === 'Date' &&
            n.name.text === 'now'
          ) {
            usesDateNow = true;
          }
          ts.forEachChild(n, scanBody);
        };
        scanBody(callback.body);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundHeartbeat) {
    throw new Error('OBSOLETE_VERIFIER: Could not locate heartbeat interval logic in route.ts');
  }

  // The oracle asserts that Date.now() is NOT found in the heartbeat logic.
  // This fails when the implementation is tightly coupled to the system clock.
  expect(usesDateNow, 'Heartbeat logic uses ambient Date.now(), preventing testability.').toBe(false);
});
