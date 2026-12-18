import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of Hard-coded Network Dependency in AccountingPeriodsPage.
 * 
 * Strategy: Analyze the Abstract Syntax Tree (AST) of the target component file.
 * The test fails if any call expression identified as 'fetch' is found, indicating 
 * that the component directly invokes global network operations instead of 
 * using an injectable service or repository.
 */

test('test_no_hardcoded_network_calls', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundFetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpressions: fetch(...)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Check for 'fetch' identifier
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        foundFetchCalls.push(node.getText());
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: Pass if NO 'fetch' calls exist within the component file scope.
  // This forces the extraction of fetching logic to a service layer.
  expect(
    foundFetchCalls,
    `Hard-coded 'fetch' calls found in ${filePath}: ${foundFetchCalls.join(', ')}. 
     Please extract the network logic into an injectable service.`
  ).toHaveLength(0);
});
