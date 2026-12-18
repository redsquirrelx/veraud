import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification: Check that the `todayIsoUtc` function in app/api/balance-sheet/route.ts
 * is parameterizable (accepts a date or clock).
 * 
 * Fails if the function exists with zero arguments (e.g., `function todayIsoUtc(): string`),
 * as this forces hardcoded dependency on `new Date()`.
 * Passes if the function signature includes at least one parameter, implying dependency injection.
 */
test('test_today_iso_utc_is_not_hardcoded', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundFunction = false;
  let isParametrized = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      foundFunction = true;
      // Check if parameters list exists and has at least one parameter
      if (node.parameters && node.parameters.length > 0) {
        isParametrized = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function no longer found in route.ts');
  }

  // Assertion: The function MUST accept arguments (injectable)
  // If this fails, the function is still defined as `todayIsoUtc(): string { ... }`
  expect(isParametrized, 'todayIsoUtc should accept parameters to allow clock injection').toBe(true);
});
