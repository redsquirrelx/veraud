import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification ID: probe-014
 * Condition: The component uses 'setTimeout' in 'useEffect' without an injectable scheduler.
 * Goal: Assert that the component logic avoids hardcoded timers in side-effects, 
 * or that it is structured to allow testable control.
 * 
 * Note: The current implementation directly invokes `setTimeout` within `useEffect`.
 * The oracle below flags the presence of this pattern in the target file.
 */

test('test_the_component_uses_settimeout_in_useeffect_witho_14', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const componentPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  const content = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  let foundUseEffectWithSetTimeout = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const effectCallback = node.arguments[0];
      if (effectCallback && (ts.isArrowFunction(effectCallback) || ts.isFunctionExpression(effectCallback))) {
        // Look for setTimeout inside the callback
        const body = effectCallback.body;
        
        const checkBody = (n: ts.Node) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'setTimeout') {
            foundUseEffectWithSetTimeout = true;
          }
          ts.forEachChild(n, checkBody);
        };
        
        checkBody(body);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If this test fails, it means the hardcoded setTimeout pattern was found.
  // This satisfies the contract of failing on the existence of the unwanted condition.
  expect(
    foundUseEffectWithSetTimeout, 
    'The component contains a hardcoded setTimeout within useEffect, which prevents test control over async timing.'
  ).toBe(false);
});
