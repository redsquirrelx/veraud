import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the real-time API route does not hardcode global Date dependencies.
 * The GET handler uses 'new Date()' and 'Date.now()' to generate connection 
 * timestamps and heartbeats, creating non-deterministic temporal coupling.
 */
test('test_no_ambient_clock_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  const violations: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' constructor calls
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
      violations.push(`Found 'new Date()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
    }

    // Check for 'Date.now()' calls
    if (ts.isCallExpression(node)) {
      const expr = node.expression;
      if (ts.isPropertyAccessExpression(expr) && 
          ts.isIdentifier(expr.expression) && expr.expression.text === 'Date' &&
          expr.name.text === 'now') {
        violations.push(`Found 'Date.now()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion FAILS if ambient clock references are detected (the unwanted condition).
  // PASSes only when these are refactored to an injected clock provider.
  expect(violations, `Ambient clock usage found in app/api/realtime/route.ts:\n${violations.join('\n')}`)
    .toHaveLength(0);
});
