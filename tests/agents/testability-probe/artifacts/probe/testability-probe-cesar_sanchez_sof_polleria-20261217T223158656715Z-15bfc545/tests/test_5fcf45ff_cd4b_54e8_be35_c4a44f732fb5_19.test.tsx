import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification for finding 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5:
 * The component 'ScheduleDialogs.tsx' uses a module-level 'send' function which 
 * acts as a hard-coded network dependency, blocking DI. 
 * This test asserts that such a function is not defined at the top-level scope.
 */
test('test_no_module_level_send_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'ScheduleDialogs.tsx',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundModuleLevelSend = false;

  function visit(node: ts.Node) {
    // Look for top-level function declarations named 'send'
    if (
      ts.isFunctionDeclaration(node) &&
      node.name &&
      node.name.text === 'send' &&
      node.parent === sourceFile
    ) {
      foundModuleLevelSend = true;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the condition persists (foundModuleLevelSend is true), the test fails.
  // We expect this to be false in a refactored version that uses dependency injection.
  expect(foundModuleLevelSend, 'Module-level "send" function detected. Refactor to inject a fetcher/client dependency instead.').toBe(false);
});
