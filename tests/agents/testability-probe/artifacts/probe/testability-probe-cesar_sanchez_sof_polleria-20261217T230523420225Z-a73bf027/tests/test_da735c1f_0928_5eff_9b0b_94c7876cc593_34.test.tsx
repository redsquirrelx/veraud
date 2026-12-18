import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability: ensures that app/api/realtime/route.ts does not 
 * contain direct global references to 'setInterval' or 'Date.now' within the 
 * ReadableStream start method context.
 * 
 * This module parses the subject source and inspects the AST of the GET handler.
 * It fails if direct temporal globals are detected, enforcing the need for
 * an injected timer/clock strategy.
 */
test('test_no_direct_global_time_dependencies', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Subject file not found at ${filePath}`);
  }

  const source = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', source, ts.ScriptTarget.Latest, true);

  const forbiddenIdentifiers = ['setInterval', 'Date'];
  let foundDirectUsage = false;

  function visit(node: ts.Node) {
    // Look for CallExpressions to global time-related methods
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Check for 'setInterval(...)'
      if (ts.isIdentifier(expression) && expression.text === 'setInterval') {
        foundDirectUsage = true;
      }
      
      // Check for 'Date.now()' or 'new Date()'
      if (ts.isPropertyAccessExpression(expression)) {
        if (ts.isIdentifier(expression.expression) && 
            expression.expression.text === 'Date' && 
            expression.name.text === 'now') {
          foundDirectUsage = true;
        }
      }
    }

    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        foundDirectUsage = true;
      }
    }

    ts.forEachChild(node, visit);
  }

  // Target the GET function exported in the route
  sourceFile.forEachChild(node => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'GET') {
      visit(node);
    }
  });

  // If foundDirectUsage is true, the test fails (the violation exists)
  // If foundDirectUsage is false, the test passes (the code is compliant)
  expect(foundDirectUsage, 
    'Direct reference to global time APIs (setInterval or Date) detected in GET handler. ' +
    'Please refactor to use an injected clock/timer dependency.'
  ).toBe(false);
});
