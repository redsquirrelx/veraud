import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detect implicit system-time dependency.
 * The component 'app/accounting/reports/cash-flow/page.tsx' uses 'new Date()' 
 * at the top-level scope (helper functions todayIso, startOfYearIso, startOfMonthIso),
 * which captures system-time during module evaluation, preventing dependency injection.
 * 
 * Assertion logic:
 * Parse the target file as an AST and verify that no top-level helper functions 
 * responsible for date initialization call 'new Date()'. 
 * This effectively mandates that time-dependent state be provided via props/context.
 */
test('test_no_implicit_system_time_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    // Look for FunctionDeclarations like 'todayIso', 'startOfYearIso', etc.
    if (ts.isFunctionDeclaration(node) && node.name) {
      const name = node.name.text;
      if (['todayIso', 'startOfYearIso', 'startOfMonthIso'].includes(name)) {
        
        // Walk the function body looking for 'new Date()' expressions
        let foundNewDate = false;
        function checkBody(child: ts.Node) {
          if (ts.isNewExpression(child)) {
            const expression = child.expression;
            if (ts.isIdentifier(expression) && expression.text === 'Date') {
              foundNewDate = true;
            }
          }
          ts.forEachChild(child, checkBody);
        }
        
        if (node.body) {
          checkBody(node.body);
        }

        if (foundNewDate) {
          foundViolations.push(name);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If these functions instantiate Date() internally, the module is non-deterministic at import-time.
  // The test PASSES only when these helpers are refactored to not perform static instantiation.
  expect(foundViolations, `The following top-level date helpers perform implicit system-time instantiation: ${foundViolations.join(', ')}`).toHaveLength(0);
});
