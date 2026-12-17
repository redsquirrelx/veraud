import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: f09adba5-be68-55a3-a575-4d711e2d5092
 * Goal: Detect hardcoded global 'fetch' usage in AccountingPeriodsPage.
 * 
 * Logic:
 * Analyzes the AST of the target component to ensure that the global 'fetch'
 * function is not invoked. Invocation of 'fetch' signals a dependency
 * on the browser global, hindering testability/DI.
 */

test('test_component_has_no_hardcoded_fetch', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'page.tsx',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const foundFetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpression: fetch(...)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Check for raw identifier "fetch"
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        foundFetchCalls.push(node.getFullText().trim());
      }
      
      // Check for window.fetch or similar
      if (ts.isPropertyAccessExpression(expression) && 
          ts.isIdentifier(expression.expression) && 
          expression.expression.text === 'window' && 
          expression.name.text === 'fetch') {
        foundFetchCalls.push(node.getFullText().trim());
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If the component still references 'fetch' directly, it fails the controllability criterion.
  // We expect 0 direct calls.
  expect(
    foundFetchCalls, 
    `Component should use an injected service instead of direct 'fetch' calls. Found: ${foundFetchCalls.length}`
  ).toHaveLength(0);
});
