import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detect hardcoded ambient clock usage in app/api/realtime/route.ts
 * 
 * This test uses the TypeScript Compiler API to inspect the AST of the target route.
 * It searches for references to the global 'Date' constructor or 'Date.now()' 
 * within the 'GET' function body, as these indicate direct ambient dependency
 * on the system clock which prevents deterministic testing.
 * 
 * PASS: No ambient Date access found in GET handler.
 * FAIL: Direct usage of 'new Date()' or 'Date.now()' observed.
 */
test('test_no_ambient_clock_in_route', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error('OBSOLETE_VERIFIER: Subject file app/api/realtime/route.ts not found.');
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundAmbientClock = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'GET') {
      // Traverse inside GET body
      node.forEachChild(child => {
        ts.forEachChild(child, checkNode);
      });
    }
    ts.forEachChild(node, visit);
  }

  function checkNode(node: ts.Node) {
    // Detect 'new Date()'
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
      foundAmbientClock = true;
    }
    // Detect 'Date.now()'
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      if (node.expression.expression.getText() === 'Date' && node.expression.name.text === 'now') {
        foundAmbientClock = true;
      }
    }
    ts.forEachChild(node, checkNode);
  }

  visit(sourceFile);

  expect(foundAmbientClock, 'Detected hardcoded ambient clock (Date/Date.now) usage in GET handler. Use an injectable clock dependency instead.').toBe(false);
});
