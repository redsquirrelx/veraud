import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of 'todayIsoUtc' controllability in app/api/balance-sheet/route.ts.
 * The oracle fails if 'todayIsoUtc' accepts zero parameters (hardcoded to system time),
 * and passes if it is refactored to accept a Date parameter (allowing injection).
 */
test('test_today_iso_utc_is_controllable', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let found = false;
  let hasParameter = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      found = true;
      // Check if the function signature includes any parameters
      hasParameter = node.parameters.length > 0;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!found) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function no longer exists.');
  }

  // The condition is: The lack of an override parameter makes it uncontrollable.
  // We assert that it HAS a parameter (is controllable) to pass.
  // If hasParameter is false, this assertion fails, correctly identifying the violation.
  expect(hasParameter, 'todayIsoUtc should accept a Date parameter for testability').toBe(true);
});
