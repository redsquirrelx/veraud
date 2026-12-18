import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the ScheduleDialogs.tsx component does not define a module-level
 * 'send' function that hardcodes the global 'fetch' API.
 * 
 * The existence of such a function (as observed in the baseline) creates an
 * uncontrolled side-effect dependency, violating clean testability.
 */
test('test_schedule_dialogs_no_global_fetch_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'ScheduleDialogs.tsx',
    fs.readFileSync(filePath, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );

  let foundModuleLevelSend = false;
  let foundFetchCall = false;

  function visit(node: ts.Node) {
    // Look for: async function send(...) { ... }
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'send') {
      foundModuleLevelSend = true;
      
      // Check if this function calls global fetch
      node.forEachChild(child => {
        if (ts.isBlock(child)) {
          child.forEachChild(statement => {
            // Check for recursive calls to 'fetch' within the 'send' function body
            const text = statement.getText();
            if (text.includes('fetch(')) {
              foundFetchCall = true;
            }
          });
        }
      });
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the harmful pattern is ABSENT.
  // We expect either no 'send' function or one that doesn't reference global 'fetch'.
  // This will fail if the hardcoded dependency remains.
  const isHealthy = !(foundModuleLevelSend && foundFetchCall);

  expect(isHealthy, 'Component contains hardcoded module-level fetch dependency in "send" function').toBe(true);
});
