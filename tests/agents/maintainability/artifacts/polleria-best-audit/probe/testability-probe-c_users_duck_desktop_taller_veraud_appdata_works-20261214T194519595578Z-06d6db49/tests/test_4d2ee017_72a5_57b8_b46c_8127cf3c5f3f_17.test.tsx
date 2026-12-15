import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of ambient Date usage in SSE startup logic.
 * The finding 4d2ee017 requires replacing ambient new Date() with 
 * an injectable clock or pass-through parameter to ensure deterministic stream events.
 * 
 * This test uses the TypeScript compiler API to inspect the `start` method
 * of the `ReadableStream` constructor in `app/api/realtime/route.ts`.
 */
test('test_no_ambient_date_in_sse_start', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundDateInstantiationInStreamStart = false;

  function visit(node: ts.Node) {
    // Look for ReadableStream constructor call
    if (ts.isNewExpression(node) && 
        ts.isIdentifier(node.expression) && 
        node.expression.text === 'ReadableStream') {
      
      const argument = node.arguments?.[0];
      if (argument && ts.isObjectLiteralExpression(argument)) {
        const startMethod = argument.properties.find(
          (p): p is ts.MethodDeclaration => 
            ts.isMethodDeclaration(p) && 
            ts.isIdentifier(p.name) && 
            p.name.text === 'start'
        );

        if (startMethod) {
          // Walk the body of the 'start' method to find 'new Date()'
          const walk = (n: ts.Node) => {
            if (ts.isNewExpression(n) && 
                ts.isIdentifier(n.expression) && 
                n.expression.text === 'Date') {
              foundDateInstantiationInStreamStart = true;
            }
            ts.forEachChild(n, walk);
          };
          walk(startMethod);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the ambient global usage is absent.
  // Fails if the anti-pattern (new Date() in start method) is detected.
  expect(
    foundDateInstantiationInStreamStart,
    "The SSE 'start' block should not use ambient 'new Date()'. Inject a clock or pass current time."
  ).toBe(false);
});
