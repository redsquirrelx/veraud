import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the transformation service avoids hardcoded 'new Date()' calls.
 * Hardcoding 'new Date()' creates an uncontrollable dependency on the system clock,
 * preventing deterministic testing of historical record creation.
 * 
 * The verifier uses the TypeScript Compiler API to parse the source and search
 * for 'new Date()' constructor invocations within the scope of the target file.
 */
test('test_transformation_no_hardcoded_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const violations: ts.Node[] = [];

  function visit(node: ts.Node) {
    // Look for NewExpression: 'new Date()'
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        violations.push(node);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion fails if any hardcoded 'new Date()' is found, 
  // enforcing the requirement to inject a date provider or parameter.
  expect(violations, `Found hardcoded 'new Date()' in ${targetPath}. Refactor to allow clock dependency injection.`).toHaveLength(0);
});
