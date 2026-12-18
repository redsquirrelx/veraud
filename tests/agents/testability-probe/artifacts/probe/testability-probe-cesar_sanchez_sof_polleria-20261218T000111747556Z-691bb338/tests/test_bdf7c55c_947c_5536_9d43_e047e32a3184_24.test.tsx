import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure `executeTransformation` is not hardcoding `new Date()`.
 * The condition persists if `executeTransformation` contains an unparameterized `new Date()` call.
 * PASSes if the dependency is abstracted or passed as an argument.
 */
test('test_transformation_time_dependency_is_injectable', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundExecuteTransformation = false;
  let hardcodedDateFound = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'executeTransformation') {
      foundExecuteTransformation = true;

      // Inspect nodes within the function for 'new Date()'
      function findNewDate(child: ts.Node) {
        if (ts.isNewExpression(child)) {
          const expression = child.expression;
          if (ts.isIdentifier(expression) && expression.text === 'Date') {
            // Check if this date usage is allowed. 
            // In the target file, it's currently hardcoded inside the transaction block.
            hardcodedDateFound = true;
          }
        }
        ts.forEachChild(child, findNewDate);
      }
      ts.forEachChild(node, findNewDate);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundExecuteTransformation) {
    throw new Error('OBSOLETE_VERIFIER: executeTransformation function not found');
  }

  // The assertion fails if hardcoded date logic exists, effectively asserting the HEALTHY invariant.
  // When refactored to use an injected dependency, this will PASS.
  expect(hardcodedDateFound, 'executeTransformation uses hardcoded new Date(), preventing testability').toBe(false);
});
