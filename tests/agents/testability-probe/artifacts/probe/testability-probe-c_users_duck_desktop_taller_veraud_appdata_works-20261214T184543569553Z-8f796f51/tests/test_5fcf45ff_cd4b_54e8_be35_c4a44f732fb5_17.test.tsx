import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: 5fcf45ff-cd4b-54e8-be35-c4a44f732fb5
 * Checks that the module-level 'send' function is removed or encapsulated
 * such that it is no longer an uncontrolled global dependency.
 * 
 * Fails if 'send' is detected as a top-level function declaration,
 * confirming the presence of the anti-pattern.
 */
test('test_schedule_dialogs_lack_injection_seam', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File ${filePath} not found`);
  }

  const source = fs.readFileSync(filePath, 'utf-8');
  const program = ts.createSourceFile('ScheduleDialogs.tsx', source, ts.ScriptTarget.Latest, true);

  let foundSendFunction = false;

  function visit(node: ts.Node) {
    // Detect top-level function declaration named 'send'
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === 'send') {
      // Confirm it's not nested inside another scope
      if (node.parent === program) {
        foundSendFunction = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(program);

  // The assertion FAILS when the hard-coded 'send' function exists (the unwanted condition).
  // PASSES when 'send' has been refactored out or replaced by an injectable alternative.
  expect(foundSendFunction, 'Found hard-coded top-level "send" function. Please refactor to inject the dependency.').toBe(false);
});
