import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification module for probe-025: Detects hard-coded 'setInterval' in app/api/realtime/route.ts.
 * 
 * The target file uses a global setInterval to manage heartbeat timing, which prevents 
 * test-time control over the stream behavior. This test uses TypeScript's AST parser 
 * to ensure that the implementation is not referencing the global setInterval, 
 * enforcing a migration to a test-injectable timer or scheduler.
 */
test('test_no_hardcoded_set_interval', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error('OBSOLETE_VERIFIER: Target file not found at expected path.');
  }

  const sourceFile = ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundInterval = false;

  function visit(node: ts.Node) {
    // Look for CallExpression targeting 'setInterval'
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'setInterval') {
      // Confirm the call is not a property access (e.g. not something.setInterval)
      // and ensure it is called within the GET function's scope.
      foundInterval = true;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If setInterval is present, the test fails, indicating lack of testability.
  // PASS when no hardcoded setInterval exists (implying abstraction or DI usage).
  expect(foundInterval, 'Found hardcoded global setInterval in app/api/realtime/route.ts').toBe(false);
});
