import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that the module-level 'send' function is not a hardcoded 
 * dependency provider that binds to the global 'fetch'.
 * 
 * The anti-pattern identified is:
 * async function send(...) { await fetch(...) }
 * 
 * To pass this test, the 'send' function should either be removed in favor of 
 * injected dependencies, or refactored to accept an optional fetcher.
 */
test('test_schedule_dialogs_has_no_injected_transport', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);

  let sendFunctionFound = false;

  function visit(node: ts.Node) {
    // Look for top-level function declaration named 'send'
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'send') {
      sendFunctionFound = true;
      
      // Check if it calls the global 'fetch' directly
      const body = node.body;
      if (body) {
        const bodyText = body.getText();
        if (bodyText.includes('fetch(') || bodyText.includes('fetch ')) {
          // If the body contains a call to global fetch, we verify if it is 
          // injected or hardcoded.
          const isHardcoded = !node.parameters.some(p => p.name.getText().includes('fetcher'));
          
          if (isHardcoded) {
            throw new Error(
              'VIOLATION: The "send" function at module scope is hardcoded to use global fetch, ' +
              'preventing dependency injection. Refactor "send" to accept a fetcher as an argument.'
            );
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If the function was refactored away entirely, we pass.
  // If it was modified to accept a fetcher, the violation check above will pass.
  expect(true).toBe(true);
});
