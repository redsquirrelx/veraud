import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification: probe-012
 * This test statically parses app/api/balance-sheet/route.ts to confirm that 
 * the `todayIsoUtc` function signature has been refactored to allow dependency 
 * injection of a date/clock, rather than hardcoding `new Date()`.
 * 
 * FAIL: When the function remains `todayIsoUtc()` (zero parameters).
 * PASS: When the function is defined as `todayIsoUtc(date?: Date)` (or similar).
 */
test('test_today_iso_utc_injection_seam', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT ?? process.cwd();
  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundTodayIsoUtc = false;
  let isDecoupled = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      foundTodayIsoUtc = true;
      // Check if the function signature now accepts parameters.
      // If parameters list length > 0, it suggests a seam has been created.
      if (node.parameters.length > 0) {
        isDecoupled = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundTodayIsoUtc) {
    throw new Error('OBSOLETE_VERIFIER: function todayIsoUtc not found in route.ts');
  }

  // The condition exists if the function still takes 0 arguments, 
  // as it forces an internal call to new Date().
  // We assert that the function is decoupled (has parameters).
  expect(isDecoupled, 'todayIsoUtc should accept a Date parameter for testability').toBe(true);
});
