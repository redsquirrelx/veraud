import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of Hardcoded Network Dependency in accounting periods component.
 * 
 * This test uses the TypeScript compiler API to parse the AST of the target page.
 * It identifies the presence of hardcoded 'fetch' calls to '/api/accounting-periods' 
 * which signals that the component is not using an injectable service layer.
 * 
 * PASS condition: No 'fetch' calls found pointing to the internal API route.
 * FAIL condition: Found instances of 'fetch("/api/accounting-periods", ...)' inside the component.
 */
test('test_no_hardcoded_fetch_in_accounting_periods', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundHardcodedCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpressions like fetch('/api/accounting-periods', ...)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        const firstArg = node.arguments[0];
        if (firstArg && ts.isStringLiteral(firstArg) && firstArg.text === '/api/accounting-periods') {
          foundHardcodedCalls.push(firstArg.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  expect(
    foundHardcodedCalls,
    `Found hardcoded fetch calls to internal API: ${JSON.stringify(foundHardcodedCalls)}. ` +
    `Expected these to be moved to an injectable service/repository.`
  ).toHaveLength(0);
});
