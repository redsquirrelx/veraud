import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: Detects hard-coded 'setTimeout' calls inside 'useEffect' hooks.
 * 
 * This test uses the TypeScript Compiler API to traverse the AST of the target file.
 * It searches for CallExpressions named 'setTimeout' within the callback body
 * of useEffect hooks. 
 * 
 * PASS: Component refactored to remove ambient 'setTimeout'.
 * FAIL: Component still contains 'setTimeout' inside 'useEffect'.
 */
test('test_set_timeout_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Component not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'page.tsx',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let hasSetTimeoutInUseEffect = false;

  function visit(node: ts.Node) {
    // Look for CallExpressions (function calls)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Check if call is 'useEffect'
      if (ts.isIdentifier(expression) && expression.text === 'useEffect') {
        const effectCallback = node.arguments[0];
        if (effectCallback && (ts.isArrowFunction(effectCallback) || ts.isFunctionExpression(effectCallback))) {
          
          // Traverse the body of the useEffect callback
          const callbackBody = effectCallback.body;
          callbackBody.forEachChild(function checkChild(child: ts.Node) {
            if (ts.isCallExpression(child)) {
              if (ts.isIdentifier(child.expression) && child.expression.text === 'setTimeout') {
                hasSetTimeoutInUseEffect = true;
              }
            }
            // Recurse into blocks to find setTimeout
            if (ts.isBlock(child)) {
              child.statements.forEach(checkChild);
            }
            if (ts.isVariableStatement(child)) {
               child.declarationList.declarations.forEach(decl => {
                 if (decl.initializer && ts.isCallExpression(decl.initializer)) {
                   if (ts.isIdentifier(decl.initializer.expression) && decl.initializer.expression.text === 'setTimeout') {
                     hasSetTimeoutInUseEffect = true;
                   }
                 }
               });
            }
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  expect(hasSetTimeoutInUseEffect, 'Found hard-coded setTimeout inside useEffect. This blocks synchronous test execution.').toBe(false);
});
