import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding: 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5
 * 
 * Verifies that the 'send' function is not defined as a module-level 
 * function that calls the global fetch, as this indicates a lack of
 * dependency injection seams. 
 * 
 * PASS: The module-level 'send' function is removed or refactored out.
 * FAIL: The 'send' function persists as a global-bound module-level utility.
 */
test('test_module_level_send_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('ScheduleDialogs.tsx', content, ts.ScriptTarget.Latest, true);

  let foundModuleLevelSend = false;

  function visit(node: ts.Node) {
    // Look for function declarations named 'send' at the top-level module scope
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === 'send') {
      // Check if it's a child of the SourceFile (module-level)
      if (node.parent === sourceFile) {
        // Verify it contains a call to 'fetch'
        let hasFetch = false;
        function checkFetch(n: ts.Node) {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'fetch') {
            hasFetch = true;
          }
          ts.forEachChild(n, checkFetch);
        }
        checkFetch(node);
        if (hasFetch) {
          foundModuleLevelSend = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If found, the defect persists (FAIL the test)
  expect(foundModuleLevelSend, 'Module-level "send" function with global fetch dependency detected. Refactor to use DI.').toBe(false);
});
