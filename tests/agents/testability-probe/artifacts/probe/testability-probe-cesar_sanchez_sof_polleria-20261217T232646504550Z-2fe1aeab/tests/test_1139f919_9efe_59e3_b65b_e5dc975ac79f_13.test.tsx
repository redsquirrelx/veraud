import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification ID: probe-013
 * This test statically analyzes the cash-flow statement page to ensure that
 * time-sensitive state initializers do not use hardcoded 'new Date()' constructors,
 * which prevent dependency injection and unit testing controllability.
 */
test('test_direct_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'page.tsx',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundNewDateInStateInitializer = false;

  function visit(node: ts.Node) {
    // Look for: const [from, setFrom] = useState<string>(startOfYearIso);
    // where startOfYearIso, todayIso, or startOfMonthIso contain 'new Date()'
    if (ts.isFunctionDeclaration(node)) {
      const name = node.name?.getText();
      if (['todayIso', 'startOfYearIso', 'startOfMonthIso'].includes(name || '')) {
        node.forEachChild((child) => {
          if (ts.isBlock(child)) {
            child.forEachChild((statement) => {
              // Search for 'new Date()' within these specific helper functions
              if (statement.getText().includes('new Date()')) {
                foundNewDateInStateInitializer = true;
              }
            });
          }
        });
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * The oracle asserts the HEALTHY state: the component should NOT have 
   * logic that derives time directly from the system clock during 
   * initialization without injection.
   */
  expect(
    foundNewDateInStateInitializer,
    'Component uses hardcoded new Date() in state helper functions, preventing time-injection.'
  ).toBe(false);
});
