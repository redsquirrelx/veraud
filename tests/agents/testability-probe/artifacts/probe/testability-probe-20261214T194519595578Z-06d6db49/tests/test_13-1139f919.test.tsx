import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier for: 1139f919-9efe-59e3-b65b-e5dc975ac79f
 * Strategy: AST traversal to identify direct 'new Date()' instantiation in component source.
 * The test fails if 'new Date()' is used, as it indicates a coupling to the system clock,
 * preventing deterministic testability for time-sensitive report periods.
 */
test('test_uncontrolled_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  const foundNewDateCalls: ts.Node[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' calls
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        foundNewDateCalls.push(node);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * ORACLE:
   * Presence of 'new Date()' in top-level functions (e.g., todayIso, startOfYearIso)
   * indicates hardcoded system time dependency.
   * Expectation: Should be ZERO direct instantiations.
   */
  expect(
    foundNewDateCalls,
    `Found uncontrolled 'new Date()' calls in ${filePath}. Refactor to inject date providers or props.`
  ).toHaveLength(0);
});
