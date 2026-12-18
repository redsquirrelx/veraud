import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification for finding: 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f
 * 
 * Analyzes the AST of app/api/realtime/route.ts to ensure that the global 'Date' 
 * constructor and 'Date.now()' static method are not used within the stream logic.
 * The test fails if 'new Date()' or 'Date.now()' is detected inside the
 * ReadableStream source code block.
 */
test('test_no_ambient_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()'
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
      foundViolations.push(`Detected 'new Date()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
    }

    // Check for 'Date.now()'
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const { expression, name } = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date' && name.text === 'now') {
        foundViolations.push(`Detected 'Date.now()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that no direct usage of ambient Date should be present in the module.
  // PASS: foundViolations length is 0.
  // FAIL: foundViolations length > 0.
  expect(foundViolations, `Ambient Date usage found in route handler: ${foundViolations.join(', ')}`).toHaveLength(0);
});
