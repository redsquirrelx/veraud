import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: Ensure time dependency is injectable.
 * The `executeTransformation` and `registerTransformation` functions currently use 
 * `new Date()` internally to set the transformation date. This prevents 
 * deterministic testing of historical records or simulated time-based logic.
 * 
 * This test uses the TypeScript Compiler API to inspect the AST of 
 * `lib/services/purchases/transformation.ts` for direct `new Date()` instantiations
 * within function bodies that are responsible for creating transformation records.
 */
test('test_transformation_functions_avoid_hardcoded_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const functionsToCheck = ['executeTransformation', 'registerTransformation'];
  const foundHardcodedDates: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name && functionsToCheck.includes(node.name.text)) {
      // Look for 'new Date()' expression inside the function body
      const findNewDate = (n: ts.Node) => {
        if (
          ts.isNewExpression(n) &&
          ts.isIdentifier(n.expression) &&
          n.expression.text === 'Date'
        ) {
          foundHardcodedDates.push(node.name!.text);
        }
        ts.forEachChild(n, findNewDate);
      };
      
      if (node.body) {
        ts.forEachChild(node.body, findNewDate);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion FAILS if we find the anti-pattern (hardcoded new Date()).
  // This satisfies the contract: the condition is "unwanted", so seeing it in the AST
  // means the system is still in the unhealthy state.
  expect(
    foundHardcodedDates, 
    `The following functions contain hardcoded 'new Date()' calls: ${foundHardcodedDates.join(', ')}. Please refactor to allow date injection.`
  ).toHaveLength(0);
});
