import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

/**
 * Verification of todayIsoUtc controllability.
 * The test fails if 'todayIsoUtc' is defined without at least one parameter,
 * as hard-coding 'new Date()' inside the function without injection is the root cause.
 */
test('test_today_iso_utc_not_hardcoded', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');

  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundFunction = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      foundFunction = true;
      
      // ORACLE: The function must accept at least one argument (e.g., date?: Date)
      // If it takes 0 arguments, it is likely using 'new Date()' internally
      const paramCount = node.parameters.length;
      
      expect(
        paramCount,
        'todayIsoUtc should accept a date parameter to allow dependency injection'
      ).toBeGreaterThan(0);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: todayIsoUtc function not found in target file');
  }
});
