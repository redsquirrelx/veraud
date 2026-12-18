import { test, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

/**
 * Verification for finding: 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5
 * The module-level 'send' function uses global 'fetch' directly, preventing injection.
 * 
 * Strategy: Analyze the AST of app/hr/schedules/ScheduleDialogs.tsx to verify if the 
 * module-level 'send' function still exists and contains a direct call to 'fetch'.
 * The oracle expects that a testable, refactored implementation will move 'send' 
 * into a scope where it can be replaced (e.g. by passing a client/fetcher as a prop)
 * or remove the module-level 'send' function entirely in favor of an injected service.
 */
test('test_schedule_dialog_fetch_seam', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  if (!fs.existsSync(filePath)) {
    throw new Error('NOT_VERIFIABLE: File not found');
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('ScheduleDialogs.tsx', content, ts.ScriptTarget.Latest, true);

  let foundModuleLevelSend = false;
  let usesGlobalFetch = false;

  function visit(node: ts.Node) {
    // Check for a module-level function named 'send'
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'send') {
      const parent = node.parent;
      if (ts.isSourceFile(parent)) {
        foundModuleLevelSend = true;
        
        // Inspect the body for direct call to 'fetch'
        node.body?.forEachChild(child => {
          if (child.getText().includes('fetch(')) {
            usesGlobalFetch = true;
          }
        });
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the HARDCODED module-level dependency is ABSENT.
  // If we find both, the condition still exists (FAIL).
  const conditionPersists = foundModuleLevelSend && usesGlobalFetch;
  
  expect(conditionPersists, 'The module-level "send" function with hardcoded "fetch" should be refactored to allow DI').toBe(false);
});
