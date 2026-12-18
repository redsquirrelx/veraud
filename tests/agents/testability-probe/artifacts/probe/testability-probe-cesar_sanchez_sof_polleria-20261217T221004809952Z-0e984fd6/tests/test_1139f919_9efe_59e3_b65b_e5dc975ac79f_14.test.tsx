import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability for CashFlowStatementPage component.
 * Ensures the component does not rely on implicit/ambient 'setTimeout' scheduling,
 * which hinders deterministic component testing.
 * 
 * Strategy: AST traversal identifying 'setTimeout' call expressions inside 
 * an 'useEffect' hook body.
 */
test('test_component_uses_settimeout_in_useeffect_for_side__14', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let usesSetTimeoutInEffect = false;

  function visit(node: ts.Node) {
    // Look for useEffect calls
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const effectBody = node.arguments[0];
      if (effectBody && (ts.isArrowFunction(effectBody) || ts.isFunctionExpression(effectBody))) {
        
        // Scan the body of the useEffect for 'setTimeout'
        const scanBody = (bodyNode: ts.Node) => {
          if (ts.isCallExpression(bodyNode) && ts.isIdentifier(bodyNode.expression) && bodyNode.expression.text === 'setTimeout') {
            usesSetTimeoutInEffect = true;
          }
          ts.forEachChild(bodyNode, scanBody);
        };
        
        scanBody(effectBody.body);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * ORACLE:
   * Expectation: The component should have refactored away from global 'setTimeout'.
   * If it still contains this pattern, the test fails, confirming the unwanted coupling.
   */
  expect(usesSetTimeoutInEffect, 'Component uses hardcoded global setTimeout in useEffect, preventing testability. Refactor to use injected scheduler or direct call.').toBe(false);
});
