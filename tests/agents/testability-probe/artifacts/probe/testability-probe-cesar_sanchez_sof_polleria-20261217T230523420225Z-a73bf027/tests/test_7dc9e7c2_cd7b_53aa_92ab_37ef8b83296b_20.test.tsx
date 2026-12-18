import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detects direct instantiation of `new Date()` within the component
 * body, which binds components to the system clock and hinders deterministic testing.
 * 
 * The verifier uses the TypeScript compiler API to parse the source and identify 
 * variable declarations or statements directly invoking the Date constructor 
 * within the component function scope.
 */
test('test_component_avoids_direct_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  let foundDirectDate = false;

  function visit(node: ts.Node) {
    // Look for FunctionDeclaration of the default export
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'AccountingPeriodsPage') {
      node.body?.statements.forEach(stmt => {
        // Look for: const now = new Date();
        stmt.forEachChild(child => {
          if (
            ts.isVariableDeclarationList(child) &&
            child.declarations.some(decl => 
              decl.initializer && 
              ts.isNewExpression(decl.initializer) &&
              decl.initializer.expression.getText() === 'Date'
            )
          ) {
            foundDirectDate = true;
          }
        });
      });
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If found, this is a violation of the testability constraint.
  // The test fails if the hardcoded dependency persists.
  expect(foundDirectDate, 'Detected direct "new Date()" instantiation within the component body. ' +
    'This binds the component to the system clock, preventing deterministic tests. ' +
    'Please inject a clock provider or pass the date as a property.').toBe(false);
});
