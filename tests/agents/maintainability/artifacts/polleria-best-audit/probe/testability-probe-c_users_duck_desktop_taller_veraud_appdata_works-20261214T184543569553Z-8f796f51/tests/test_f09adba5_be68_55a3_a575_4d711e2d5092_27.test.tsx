import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detects hardcoded network 'fetch' calls within the component.
 * The component must delegate network operations to an injectable service
 * to improve testability and modularity.
 * 
 * If the structural check finds `fetch("/api/...", ...)` inside the component's scope,
 * the test fails.
 */
test('test_no_hardcoded_network_fetch', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/accounting/(records)/periods/page.tsx'
  );

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  let foundDirectFetch = false;

  function visit(node: ts.Node) {
    // Look for CallExpression that are direct calls to "fetch"
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fetch') {
      const args = node.arguments;
      // Check if the first argument is a string literal starting with /api/
      if (args.length > 0 && ts.isStringLiteral(args[0])) {
        if (args[0].text.startsWith('/api/')) {
          foundDirectFetch = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundDirectFetch is true, the condition persists (Test fails)
  // If foundDirectFetch is false, the condition is absent (Test passes)
  expect(foundDirectFetch, 'Hardcoded fetch call found in component scope. Extract into a service/repository.').toBe(false);
});
