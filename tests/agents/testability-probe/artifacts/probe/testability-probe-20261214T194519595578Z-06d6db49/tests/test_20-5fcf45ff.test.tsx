import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verify that 'app/hr/schedules/ScheduleDialogs.tsx' does not define a module-level 
 * 'send' function that is used as a hardcoded network transport.
 * 
 * The presence of such a function (defined in the module scope and calling 'fetch')
 * prevents dependency injection and makes the component untestable without 
 * global-scope pollution.
 */
test('test_schedule_dialogs_has_no_global_send_function', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/hr/schedules/ScheduleDialogs.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let hasModuleLevelSend = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node)) {
      const name = node.name?.escapedText;
      if (name === 'send') {
        // Check if it calls fetch
        let callsFetch = false;
        node.forEachChild(child => {
          if (ts.isBlock(child)) {
            child.forEachChild(stmt => {
              if (ts.isTryStatement(stmt)) {
                stmt.tryBlock.forEachChild(expr => {
                  if (expr.getText().includes('fetch(')) {
                    callsFetch = true;
                  }
                });
              }
            });
          }
        });

        if (callsFetch) {
          hasModuleLevelSend = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle: if the hardcoded 'send' function is found, the test fails.
  // This expects the component to be refactored to use props/context instead.
  expect(hasModuleLevelSend, 'Found hard-coded module-level "send" function using fetch. Please refactor to support dependency injection.').toBe(false);
});
