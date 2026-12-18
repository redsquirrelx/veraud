import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: test_direct_fetch_usage
 * Finding: 244fd479-3b73-5f07-861e-d4640c59b771
 * Strategy: Analyze AST for global 'fetch' calls in the target component.
 * 
 * The component 'app/sales/kitchen/products/page.tsx' currently uses the global
 * 'fetch' API directly within useEffect and event handlers (handleSaveProduct, 
 * handleToggleProductStatus, etc.). This makes the component hard to test in 
 * isolation.
 * 
 * This oracle checks for direct calls to the 'fetch' identifier.
 * A refactor to an injectable service layer will replace these calls with 
 * service methods (e.g., productApi.save()), removing the 'fetch' identifier 
 * usage from the component.
 */

test('test_direct_fetch_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  let fetchCalls = 0;

  function visit(node: ts.Node) {
    // Detect expressions like 'fetch(...)'
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        fetchCalls++;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition is that the component relies on global 'fetch'.
  // If fetchCalls > 0, the component is still coupled.
  // We expect this to FAIL in the current state and PASS once dependency injection is implemented.
  expect(fetchCalls, `Component still has ${fetchCalls} direct references to global 'fetch'`).toBe(0);
});
