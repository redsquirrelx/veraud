import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the accounting periods page does not instantiate 'new Date()' directly.
 * Direct use of 'new Date()' creates uncontrollable time-based side effects, preventing
 * deterministic testing of past or future fiscal periods.
 */
test('test_no_direct_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const directDateCalls: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' syntax
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.escapedText === 'Date') {
        // Collect location info for better error messages
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        directDateCalls.push(`Line ${line + 1}:${character + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If directDateCalls is empty, the healthy state is achieved.
  // Fails if 'new Date()' is present in the component.
  expect(
    directDateCalls,
    `Found direct instantiation of 'new Date()' at: ${directDateCalls.join(', ')}. 
     Replace with an injected clock provider or a test-controlled date parameter.`
  ).toHaveLength(0);
});
