import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of uncontrollability in transformation services.
 * The `executeTransformation` and `registerTransformation` functions instantiate `new Date()`
 * directly. This test asserts the absence of the `new Date()` pattern within the 
 * identified transformation service.
 * 
 * Note: If the file is refactored to accept an optional 'date' argument 
 * or a clock provider, the AST check for the 'new Date()' constructor 
 * should fail to find direct instantiations, indicating a pass.
 */

test('test_transformation_no_hardcoded_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const violations: string[] = [];

  function visit(node: ts.Node) {
    // Look for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // Confirm it's not a mock-like usage; specifically looking for direct system-clock calls.
        // If we find 'new Date()', we flag it.
        violations.push(`Found hardcoded 'new Date()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the denounced condition is ABSENT.
  // If violations exist, the test FAILS (the hardcoded condition persists).
  // If violations are zero, the test PASSES (the condition is absent).
  expect(violations, `Hardcoded 'new Date()' found: ${violations.join(', ')}`).toHaveLength(0);
});
