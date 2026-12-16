import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure ScheduleDialogs.tsx does not rely on a hardcoded, 
 * unconfigurable module-level 'send' function for API operations.
 * 
 * The anti-pattern is a function `async function send(...)` defined at the top-level 
 * scope that directly wraps the global `fetch`. Testability requires that these
 * components accept an API client or fetcher via props/context.
 */
test('test_schedule_dialogs_has_no_injected_fetcher', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'ScheduleDialogs.tsx',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundModuleLevelSend = false;

  function visit(node: ts.Node) {
    // Look for a top-level function declaration named 'send'
    if (
      ts.isFunctionDeclaration(node) &&
      node.name &&
      node.name.text === 'send'
    ) {
      // Check if this is truly at the top level (child of SourceFile)
      if (node.parent === sourceFile) {
        foundModuleLevelSend = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that the hardcoded function MUST NOT be present as a module-level utility.
  // We assert it is ABSENT to pass the test.
  expect(
    foundModuleLevelSend,
    'Found a hardcoded module-level `send` function in ScheduleDialogs.tsx. ' +
    'Refactor to inject an API client via props to support unit testing.'
  ).toBe(false);
});
