import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification: test_no_ambient_date_instantiation
 * Finding: 1139f919-9efe-59e3-b65b-e5dc975ac79f
 * 
 * Strategy: AST Analysis
 * Ensures that the component module avoids direct 'new Date()' calls in its top-level scope,
 * as these create hidden dependencies on the system clock, preventing test determinism.
 * 
 * We parse the file and check if functions defined in the module call 'new Date()'.
 * This is an oracle: it fails if hardcoded ambient Date constructors are present.
 */
test('test_no_ambient_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    // Check for 'new Date()' constructor usage
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // We permit inside the render logic (e.g., event handlers or callbacks) 
        // if they were inside component state functions or effects, 
        // but here we specifically target the reported design flaw: 
        // global/module-level dependency in helper functions like todayIso.
        foundViolations.push(`Found 'new Date()' at line ${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // According to the report, the violation is the direct instantiation in helper functions 
  // (todayIso, startOfYearIso, startOfMonthIso) which are module-level functions.
  // The assertion passes when these are removed or refactored to take a clock provider.
  expect(foundViolations.length, `Violations found: ${foundViolations.join('; ')}`).toBe(0);
});
