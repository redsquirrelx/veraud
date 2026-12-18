import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that the `GET` handler in `app/api/realtime/route.ts` does not directly
 * instantiate `new Date()` or call `Date.now()` within the `ReadableStream` start method,
 * as this forces an uncontrollable ambient dependency.
 * 
 * This test uses the TypeScript Compiler API to inspect the AST.
 */
test('test_no_ambient_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    // Look for 'new Date()' or 'Date.now()' inside the GET function
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        foundViolations.push(`Direct instantiation: new Date() at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }

    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isPropertyAccessExpression(expression)) {
        if (ts.isIdentifier(expression.expression) && expression.expression.text === 'Date' &&
            ts.isIdentifier(expression.name) && expression.name.text === 'now') {
          foundViolations.push(`Direct access: Date.now() at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  // Find the GET function export
  let getExport: ts.FunctionDeclaration | null = null;
  sourceFile.statements.forEach(node => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'GET') {
      getExport = node;
    }
  });

  if (!getExport) {
    throw new Error('OBSOLETE_VERIFIER: GET handler not found in app/api/realtime/route.ts');
  }

  // Analyze the scope of the GET handler
  visit(getExport);

  // The oracle asserts that NO ambient date usage exists.
  // Fails if foundViolations is not empty.
  expect(foundViolations, `Ambient Date usage detected: ${foundViolations.join(', ')}`).toHaveLength(0);
});
