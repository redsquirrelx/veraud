import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detect hardcoded 'new Date()' instantiation in report helper functions.
 * 
 * The component 'app/accounting/reports/cash-flow/page.tsx' uses top-level date helper functions
 * (todayIso, startOfYearIso, startOfMonthIso) that instantiate 'new Date()' directly.
 * This pattern creates a rigid dependency on the system clock, preventing testability
 * (i.e., injecting a specific date for report generation tests).
 * 
 * We use the TS compiler API to inspect the AST of these specific functions and confirm
 * the presence of 'new Date()' expressions.
 */

test('test_no_direct_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  const foundDateInstantiations: string[] = [];

  function visit(node: ts.Node) {
    // Look for FunctionDeclarations named todayIso, startOfYearIso, or startOfMonthIso
    if (ts.isFunctionDeclaration(node) && node.name) {
      const funcName = node.name.text;
      if (['todayIso', 'startOfYearIso', 'startOfMonthIso'].includes(funcName)) {
        
        // Inspect the function body for 'new Date()'
        node.forEachChild(child => {
          function findNewDate(n: ts.Node) {
            if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Date') {
              foundDateInstantiations.push(`${funcName} -> new Date()`);
            }
            ts.forEachChild(n, findNewDate);
          }
          findNewDate(child);
        });
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion: We expect the code to be free of hardcoded global Date instantiations.
  // If the list is not empty, the component is still hardcoded and violates testability.
  expect(
    foundDateInstantiations, 
    `Found hardcoded direct Date instantiations in control-dependent functions: ${foundDateInstantiations.join(', ')}`
  ).toHaveLength(0);
});
