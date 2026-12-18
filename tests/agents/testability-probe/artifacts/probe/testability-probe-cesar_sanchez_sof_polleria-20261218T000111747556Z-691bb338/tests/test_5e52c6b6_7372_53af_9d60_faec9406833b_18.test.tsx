import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of uncontrolled Date dependency in GET handler.
 * 
 * The accounting period API controller uses 'new Date().getFullYear()' to determine 
 * the default year, which creates a hidden dependency on the system clock.
 * This test asserts that such a direct call is not present within the GET function 
 * scope of the route handler.
 */
test('test_uncontrolled_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Subject not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let getFunctionBody: ts.Node | undefined;

  function findGET(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'GET') {
      getFunctionBody = node.body;
      return;
    }
    ts.forEachChild(node, findGET);
  }

  findGET(sourceFile);

  if (!getFunctionBody) {
    throw new Error('GET function not found in target file');
  }

  // Traverse the AST to check for 'new Date().getFullYear()'
  let foundUncontrolledDate = false;

  function walk(node: ts.Node) {
    // Look for expression: new Date().getFullYear()
    // Specifically: CallExpression (getFullYear) -> PropertyAccessExpression -> CallExpression (new Date())
    if (ts.isCallExpression(node) && 
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'getFullYear' &&
        ts.isNewExpression(node.expression.expression) &&
        ts.isIdentifier(node.expression.expression.expression) &&
        node.expression.expression.expression.text === 'Date') {
      foundUncontrolledDate = true;
    }

    if (!foundUncontrolledDate) {
      ts.forEachChild(node, walk);
    }
  }

  walk(getFunctionBody);

  // FAIL when uncontrolled date usage persists
  expect(foundUncontrolledDate, 'GET handler should not use "new Date().getFullYear()" directly').toBe(false);
});
