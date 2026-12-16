import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of product service boundary in app/sales/kitchen/products/page.tsx.
 * The test parses the source AST to ensure that no direct `fetch` calls are made
 * within the component, which indicates missing dependency injection for product operations.
 */
test('test_component_has_no_direct_fetch_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');

  if (!fs.existsSync(componentPath)) {
    throw new Error(`Component not found at: ${componentPath}`);
  }

  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'page.tsx',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  const foundFetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpression: fetch(...)
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fetch') {
      const start = node.getStart();
      foundFetchCalls.push(sourceCode.substring(start, node.getEnd()));
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If direct fetch calls are present, the component is tightly coupled to global fetch
  // and lacks an injectable service layer. We assert that the count of such calls is zero.
  expect(
    foundFetchCalls,
    `Found direct usage of global 'fetch' in the component, preventing service dependency injection: ${JSON.stringify(foundFetchCalls)}`
  ).toHaveLength(0);
});
