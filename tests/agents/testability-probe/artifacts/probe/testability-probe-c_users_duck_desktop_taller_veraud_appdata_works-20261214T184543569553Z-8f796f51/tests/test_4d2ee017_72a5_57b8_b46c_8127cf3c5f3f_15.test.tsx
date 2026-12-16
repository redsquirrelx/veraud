import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of ambient clock usage in app/api/realtime/route.ts.
 * The test parses the source file as an AST and searches for direct references
 * to 'new Date()' or 'Date.now()'.
 * 
 * Fails if the ambient clock is accessed directly, indicating a lack of
 * injectable time providers.
 */
test('test_no_ambient_clock_in_route', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundClockReferences: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' -> NewExpression
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
      foundClockReferences.push('new Date()');
    }

    // Check for 'Date.now()' -> CallExpression
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const propAccess = node.expression;
      if (ts.isIdentifier(propAccess.expression) && propAccess.expression.text === 'Date' &&
          propAccess.name.text === 'now') {
        foundClockReferences.push('Date.now()');
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assert that no ambient clock references are found in the logic
  expect(foundClockReferences, `Found prohibited ambient clock usage: ${foundClockReferences.join(', ')}`).toHaveLength(0);
});
