import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification module: ensures todayIsoUtc in app/api/balance-sheet/route.ts
 * is decoupled from implicit system time by requiring at least one parameter
 * (allowing dependency injection of a date/clock).
 * 
 * Fails if todayIsoUtc() is parameterless, as this hard-codes a dependency
 * on the environment's wall-clock.
 */
test('test_today_iso_utc_signature_controllability', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  
  const targetPath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(targetPath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let found = false;
  let hasParameters = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      found = true;
      // Check if the function signature has any parameters
      hasParameters = node.parameters.length > 0;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!found) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function no longer found in app/api/balance-sheet/route.ts');
  }

  // The oracle asserts that the function MUST accept a parameter to be controllable.
  // We FAIL if it is still parameterless (the unwanted condition).
  expect(hasParameters, 'todayIsoUtc should accept an optional Date parameter for controllability (found 0 params)').toBe(true);
});
