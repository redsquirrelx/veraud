import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability for ReadableStream lifecycle in app/api/realtime/route.ts.
 * The oracle identifies usage of global timers (setInterval) and clock functions (Date.now)
 * within the 'start' callback of the ReadableStream constructor.
 * 
 * To pass this test, the subject must inject a time provider or clock abstraction
 * instead of invoking these globals directly.
 */
test('test_no_direct_global_timer_usage', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const forbiddenGlobals = ['setInterval', 'Date'];
  const violations: string[] = [];

  function visit(node: ts.Node) {
    // Look for ReadableStream constructor or call
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'ReadableStream') {
      const argument = node.arguments?.[0];
      if (argument && ts.isObjectLiteralExpression(argument)) {
        const startMethod = argument.properties.find(
          (p): p is ts.MethodDeclaration => ts.isMethodDeclaration(p) && ts.isIdentifier(p.name) && p.name.text === 'start'
        );

        if (startMethod) {
          // Inspect the body of the start method for direct global usage
          const checkNode = (n: ts.Node) => {
            if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
              if (forbiddenGlobals.includes(n.expression.text)) {
                violations.push(`Direct call to ${n.expression.text} found in start()`);
              }
            }
            // Check for Date.now() specifically
            if (ts.isPropertyAccessExpression(n) && 
                ts.isIdentifier(n.expression) && n.expression.text === 'Date' && 
                n.name.text === 'now') {
              violations.push('Direct call to Date.now() found in start()');
            }
            ts.forEachChild(n, checkNode);
          };
          checkNode(startMethod);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that no direct global timer usage persists
  expect(violations, `Violations found: ${violations.join(', ')}`).toHaveLength(0);
});
