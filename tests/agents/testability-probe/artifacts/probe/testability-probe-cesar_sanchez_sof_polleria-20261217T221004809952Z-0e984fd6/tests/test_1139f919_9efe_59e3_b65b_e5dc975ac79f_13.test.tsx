import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: Detects ambient `new Date()` calls inside helper functions.
 * 
 * Ambient instantiation of Date objects inside top-level component files 
 * creates non-deterministic side effects that make unit testing impossible 
 * without patching the global environment.
 */
test('test_no_ambient_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  const violations: string[] = [];

  function visit(node: ts.Node) {
    // Look for 'new Date()' constructors that are not explicitly allowed
    // i.e., inside function definitions for date range initialization
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        const parent = node.parent;
        // Check if this is being used in an initializer function (todayIso, etc)
        // or top-level component scope.
        if (ts.isVariableDeclaration(parent) || ts.isReturnStatement(parent.parent)) {
          violations.push(node.getFullText().trim());
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assert that no hardcoded ambient Date constructors are present.
  // Corrective action should involve passing date objects as props or using a service.
  expect(violations, `Found forbidden ambient Date instantiations: ${violations.join(', ')}`).toHaveLength(0);
});
