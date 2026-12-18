import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of testability via scheduler injection.
 * 
 * The target component (CashFlowStatementPage) historically utilized a hard-coded 
 * global 'setTimeout' inside a useEffect to trigger data loading. 
 * This creates non-determinism and prevents effective test orchestration.
 * 
 * This test uses the TypeScript Compiler API to perform static analysis on the source
 * code. It fails if it detects the literal use of the global 'setTimeout' identifier
 * within the component's useEffect block (or globally, as the architecture should 
 * avoid global scheduler reliance in favor of DI or async patterns).
 */
test('test_no_hardcoded_set_timeout', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const componentPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundSetTimeout = { exists: false };

  function visit(node: ts.Node) {
    // Look for CallExpressions (e.g., setTimeout(...))
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'setTimeout') {
        foundSetTimeout.exists = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: If foundSetTimeout is true, the unwanted dependency exists.
  // The test PASSES when the dependency is removed (foundSetTimeout is false).
  expect(
    foundSetTimeout.exists,
    'Component still uses hardcoded global "setTimeout". Refactor to use injected scheduler or async patterns.'
  ).toBe(false);
});
