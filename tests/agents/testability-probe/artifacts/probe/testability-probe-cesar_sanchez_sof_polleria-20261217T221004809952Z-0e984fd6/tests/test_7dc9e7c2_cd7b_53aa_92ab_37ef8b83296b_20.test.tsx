import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detect hardcoded system clock dependency.
 * The component `AccountingPeriodsPage` uses `new Date()` inside the component body,
 * which creates an uncontrollable dependency on the system clock.
 * 
 * Strategy: Parse the component file as an AST and scan for `new Date()` 
 * expressions within the component function scope.
 */
test('test_no_ambient_clock_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'page.tsx',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundAmbientDate = false;

  function visit(node: ts.Node) {
    // Look for the main component function declaration
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'AccountingPeriodsPage') {
      
      // Look for 'new Date()' usage inside the function body
      const findNewDate = (child: ts.Node) => {
        if (
          ts.isNewExpression(child) &&
          ts.isIdentifier(child.expression) &&
          child.expression.text === 'Date'
        ) {
          foundAmbientDate = true;
        }
        ts.forEachChild(child, findNewDate);
      };
      
      if (node.body) {
        ts.forEachChild(node.body, findNewDate);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assert that we did NOT find 'new Date()'
  // If found, it implies the component is still coupled to the system clock
  expect(foundAmbientDate, 'Component still uses hardcoded "new Date()", violating testability requirements').toBe(false);
});
