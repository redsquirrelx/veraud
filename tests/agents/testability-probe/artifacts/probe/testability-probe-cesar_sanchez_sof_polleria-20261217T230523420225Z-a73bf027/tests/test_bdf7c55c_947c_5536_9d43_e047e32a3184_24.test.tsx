import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the 'executeTransformation' and 'registerTransformation' functions
 * in 'lib/services/purchases/transformation.ts' do not rely on hardcoded 'new Date()'.
 * 
 * The probe checks for the presence of the 'new Date()' constructor call within the 
 * body of these functions. If found, the test fails, indicating that time is not
 * effectively injectable (hardcoded to system clock).
 */
test('test_transformation_date_injection_capability', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const targets = ['executeTransformation', 'registerTransformation'];
  const violations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name && targets.includes(node.name.text)) {
      // Look for 'new Date()' inside the function body
      let foundNewDate = false;
      function checkInternal(n: ts.Node) {
        if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Date') {
          foundNewDate = true;
        }
        ts.forEachChild(n, checkInternal);
      }
      checkInternal(node);
      if (foundNewDate) {
        violations.push(node.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If violation exists, fail. 
  // Absence of 'new Date()' indicates the function is likely using a parameter or injected clock.
  expect(violations, `Functions ${violations.join(', ')} still contain hardcoded new Date()`).toEqual([]);
});
