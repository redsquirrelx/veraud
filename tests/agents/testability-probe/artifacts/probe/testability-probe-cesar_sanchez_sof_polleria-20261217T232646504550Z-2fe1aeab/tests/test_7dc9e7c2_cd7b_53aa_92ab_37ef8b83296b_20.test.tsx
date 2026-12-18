import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that the component does not contain a hardcoded "new Date()" initialization
 * which creates an untestable dependency on the system clock.
 * 
 * The oracle scans the source file AST for 'NewExpression' nodes targeting 'Date'.
 * Passing: The component either injects time, uses a hook for the clock, or computes date 
 * via non-global means, resulting in the absence of a direct 'new Date()' call in the
 * rendering body.
 */
test('test_no_direct_system_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  const content = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  let hasDirectDateUsage = false;

  function visit(node: ts.Node) {
    // Detect "new Date()"
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        hasDirectDateUsage = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // FAIL if 'new Date()' is found, indicating a hardcoded system time dependency
  // PASS if absent, indicating effective time dependency isolation
  expect(hasDirectDateUsage, 'Detected direct "new Date()" call in component. Please inject a clock provider or current date prop.').toBe(false);
});
