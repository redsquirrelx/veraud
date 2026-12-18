import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of controllable date logic in app/api/balance-sheet/route.ts.
 * 
 * The `todayIsoUtc` function as defined originally performs a side-effectful 
 * `new Date()` instantiation, making it impossible to control the time in 
 * isolation for deterministic reporting tests.
 * 
 * This test asserts that the function signature has been refactored to allow 
 * parameter injection (e.g., `(date?: Date) => string`).
 */
test('test_today_iso_utc_is_controllable', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundTodayIsoUtc: ts.FunctionDeclaration | null = null;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      foundTodayIsoUtc = node;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundTodayIsoUtc) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function no longer found.');
  }

  // The condition is met when the function signature accepts at least one parameter
  // representing the date, instead of relying solely on internal instantiation.
  const params = foundTodayIsoUtc.parameters;
  const isControllable = params.length > 0;

  // If params.length is 0, the function is still hardcoded to Date().
  // We FAIL when the hardcoded side-effect is detected (param count is 0).
  expect(isControllable, 'todayIsoUtc should accept a date parameter to be testable').toBe(true);
});
