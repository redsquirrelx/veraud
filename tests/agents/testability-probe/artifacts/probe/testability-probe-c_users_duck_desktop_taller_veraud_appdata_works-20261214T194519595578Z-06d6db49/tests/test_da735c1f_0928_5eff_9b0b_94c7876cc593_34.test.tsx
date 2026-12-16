import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verifies that the ReadableStream in app/api/realtime/route.ts does not directly
 * reference the global `setInterval` or `Date.now()`.
 *
 * This test uses the TypeScript compiler API to inspect the AST of the GET handler.
 * It fails if it detects direct property access or identifier usage of prohibited
 * global timers within the 'start' method of the ReadableStream constructor.
 */
test('test_realtime_stream_avoids_global_timers', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app', 'api', 'realtime', 'route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let violationFound = false;

  function visit(node: ts.Node) {
    // Look specifically for the 'start' method object literal property
    if (ts.isMethodDeclaration(node) || (ts.isPropertyAssignment(node) && node.name.getText() === 'start')) {
      node.forEachChild(child => {
        // Search for direct usage of setInterval or Date.now
        if (ts.isIdentifier(child)) {
          if (child.escapedText === 'setInterval' || child.escapedText === 'Date') {
            violationFound = true;
          }
        }
        
        // Also catch PropertyAccessExpression (e.g. Date.now())
        if (ts.isPropertyAccessExpression(child)) {
          if (child.expression.getText() === 'Date' && child.name.getText() === 'now') {
            violationFound = true;
          }
        }
      });
    }
    
    if (!violationFound) {
      ts.forEachChild(node, visit);
    }
  }

  visit(sourceFile);

  // The assertion FAILS if direct global access persists.
  // It PASSES when the code is refactored to use an injectable clock/timer.
  expect(violationFound, 'Found direct usage of global setInterval or Date.now inside ReadableStream start()').toBe(false);
});
