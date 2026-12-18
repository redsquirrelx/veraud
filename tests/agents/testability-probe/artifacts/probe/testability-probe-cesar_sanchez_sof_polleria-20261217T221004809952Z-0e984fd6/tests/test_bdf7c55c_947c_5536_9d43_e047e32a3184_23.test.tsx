import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification: Ensure `executeTransformation` and `registerTransformation` do not
 * contain hardcoded `new Date()` calls that prevent testability.
 * 
 * The probe parses the source AST to identify any `NewExpression` targeting the global `Date`
 * object within the specified service file.
 */
test('test_transformation_service_has_no_hardcoded_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const violatingCalls: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        violatingCalls.push(`Line ${line + 1}: new Date() detected.`);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the service has been refactored to accept a Date parameter or inject a clock,
  // there should be zero direct 'new Date()' calls in the source code.
  expect(
    violatingCalls,
    `Found hardcoded new Date() calls which block testability: ${violatingCalls.join(' ')}`
  ).toHaveLength(0);
});
