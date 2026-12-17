import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of the 'todayIsoUtc' function controllability.
 * 
 * The finding identifies that 'todayIsoUtc' in 'app/api/balance-sheet/route.ts'
 * lacks a parameter for temporal control, relying directly on 'new Date()'.
 * This test uses the TypeScript Compiler API to verify that 'todayIsoUtc' 
 * accepts at least one parameter (e.g., 'date?: Date'), which allows for 
 * injecting controlled clock values.
 */
test('test_today_iso_utc_is_parameterized', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundTodayIsoUtc = false;
  let hasParameters = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      foundTodayIsoUtc = true;
      // Check if parameters exist (must be > 0 to be controllable)
      if (node.parameters.length > 0) {
        hasParameters = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundTodayIsoUtc) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function no longer exists');
  }

  // The oracle fails if the function is still parameterless (the root cause of the finding).
  // When corrected, hasParameters will be true, causing the test to pass.
  expect(
    hasParameters,
    'todayIsoUtc should accept at least one parameter to allow temporal injection (e.g., date?: Date)'
  ).toBe(true);
});
