import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f
 * The `GET` handler in `app/api/realtime/route.ts` contains hardcoded `new Date()` 
 * and `Date.now()` calls inside the `start()` method of the `ReadableStream`.
 * This verification uses static AST analysis to ensure these ambient globals are 
 * removed in favor of a controllable source.
 */
test('test_no_ambient_date_in_stream', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    // Look for the start() method within the ReadableStream constructor
    if (ts.isMethodDeclaration(node) && node.name.getText() === 'start') {
      
      const inspectNode = (child: ts.Node) => {
        // Detect: new Date()
        if (ts.isNewExpression(child)) {
          const expression = (child as ts.NewExpression).expression;
          if (ts.isIdentifier(expression) && expression.text === 'Date') {
            foundViolations.push(`Found 'new Date()' usage at line ${sourceFile.getLineAndCharacterOfPosition(child.getStart()).line + 1}`);
          }
        }
        // Detect: Date.now()
        if (ts.isCallExpression(child)) {
          const expression = child.expression;
          if (
            ts.isPropertyAccessExpression(expression) &&
            ts.isIdentifier(expression.expression) && expression.expression.text === 'Date' &&
            expression.name.text === 'now'
          ) {
            foundViolations.push(`Found 'Date.now()' usage at line ${sourceFile.getLineAndCharacterOfPosition(child.getStart()).line + 1}`);
          }
        }
        ts.forEachChild(child, inspectNode);
      };

      ts.forEachChild(node, inspectNode);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The list of ambient time-source violations must be empty.
  // Fails if hardcoded Date/Date.now() are present in the stream logic.
  expect(foundViolations, `Ambient time source detected: ${foundViolations.join(', ')}`).toHaveLength(0);
});
