import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of module-level Date instantiation.
 * 
 * The file app/accounting/reports/cash-flow/page.tsx uses module-level functions 
 * (todayIso, startOfYearIso, startOfMonthIso) which call 'new Date()' to define 
 * initial state values. This pattern is problematic for testing as it couples 
 * component initialization to the execution-time system clock, preventing 
 * deterministic state simulation.
 * 
 * This test uses the TypeScript Compiler API to analyze the AST of the target 
 * file and detect these specific function declarations containing 'new Date()'.
 */
test('test_no_module_level_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const targetPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  if (!fs.existsSync(targetPath)) throw new Error(`NOT_VERIFIABLE: Path ${targetPath} missing`);

  const sourceFile = ts.createSourceFile(
    targetPath,
    fs.readFileSync(targetPath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundViolations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const functionName = node.name.getText();
      // Target helpers defined at module level
      if (['todayIso', 'startOfYearIso', 'startOfMonthIso'].includes(functionName)) {
        let hasNewDate = false;
        
        // Inspect function body for 'new Date()'
        function inspectBody(child: ts.Node) {
          if (ts.isNewExpression(child)) {
            const expression = child.expression;
            if (ts.isIdentifier(expression) && expression.text === 'Date') {
              hasNewDate = true;
            }
          }
          ts.forEachChild(child, inspectBody);
        }

        if (node.body) {
          inspectBody(node.body);
        }

        if (hasNewDate) {
          foundViolations.push(functionName);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The specific identified functions should not contain direct 'new Date()' 
  // calls at the module level.
  expect(
    foundViolations, 
    `Module-level helpers ${foundViolations.join(', ')} contain hardcoded 'new Date()' calls.`
  ).toEqual([]);
});
