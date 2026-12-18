import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifies that 'executeTransformation' and 'registerTransformation' no longer
 * rely on hardcoded 'new Date()' calls for transaction timestamps.
 * 
 * The condition is absent if the function signature includes a date parameter
 * or if no 'new Date()' allocation is found within the function bodies.
 */
test('test_execute_transformation_no_hardcoded_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundFunctions: { name: string; hasNewDate: boolean }[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) || (ts.isVariableDeclaration(node) && node.initializer && ts.isArrowFunction(node.initializer))) {
      const name = node.name ? node.name.getText() : (ts.isVariableDeclaration(node) ? node.name.getText() : 'anonymous');
      
      if (name === 'executeTransformation' || name === 'registerTransformation') {
        let hasNewDate = false;
        
        // Traverse the function body to find 'new Date()'
        function checkNode(n: ts.Node) {
          if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Date') {
            hasNewDate = true;
          }
          ts.forEachChild(n, checkNode);
        }
        
        checkNode(node);
        foundFunctions.push({ name, hasNewDate });
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  const violations = foundFunctions.filter(f => f.hasNewDate);
  
  // The oracle asserts that no hardcoded global Date constructor is found in these critical paths.
  expect(violations, `Functions ${violations.map(v => v.name).join(', ')} contain hardcoded 'new Date()'`).toHaveLength(0);
});
