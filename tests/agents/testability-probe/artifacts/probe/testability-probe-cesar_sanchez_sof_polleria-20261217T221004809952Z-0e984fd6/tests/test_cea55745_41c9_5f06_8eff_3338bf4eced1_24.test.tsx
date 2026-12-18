import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: Detect hard-coded setInterval heartbeat in app/api/realtime/route.ts.
 * The test fails if a direct call to the global 'setInterval' is identified within 
 * the 'ReadableStream' start method, as this indicates a lack of timer injection/control.
 */
test('test_no_hardcoded_set_interval', () => {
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

  let hasHardcodedSetInterval = false;

  function visit(node: ts.Node) {
    // Look for CallExpression identifying 'setInterval'
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'setInterval') {
      // Walk up the tree to see if this is inside the ReadableStream start method
      let parent = node.parent;
      let insideReadableStreamStart = false;

      while (parent) {
        if (ts.isMethodDeclaration(parent) && ts.isIdentifier(parent.name) && parent.name.text === 'start') {
          insideReadableStreamStart = true;
          break;
        }
        parent = parent.parent;
      }

      if (insideReadableStreamStart) {
        hasHardcodedSetInterval = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: Pass only if no hardcoded 'setInterval' is found within the start() scope.
  // Fails if the anti-pattern persists.
  expect(hasHardcodedSetInterval, 'Found hardcoded global setInterval in ReadableStream.start(). Please inject a timer/scheduler factory.').toBe(false);
});
