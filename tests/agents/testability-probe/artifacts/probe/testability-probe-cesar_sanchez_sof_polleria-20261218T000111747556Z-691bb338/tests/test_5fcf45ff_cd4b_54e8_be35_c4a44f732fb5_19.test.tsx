import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification of the hard-coded 'send' function dependency.
 * The 'send' function is defined at the module level in ScheduleDialogs.tsx 
 * and calls global 'fetch' directly, making it impossible to inject a 
 * mock transport.
 * 
 * This test asserts the absence of a module-level 'send' function that
 * captures the global 'fetch' scope.
 */
test('test_no_module_level_send_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('temp.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let foundModuleLevelSend = false;

  function visit(node: ts.Node) {
    // Look for FunctionDeclarations at the top level
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === 'send') {
      // Check if it is a child of the SourceFile (module level)
      if (node.parent === sourceFile) {
        // Verify it accesses global fetch
        const bodyText = node.getText();
        if (bodyText.includes('fetch(')) {
          foundModuleLevelSend = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that the module-level function MUST NOT exist as a hard-coded dependency.
  // We expect 'foundModuleLevelSend' to be false.
  expect(foundModuleLevelSend, 
    "Component contains a hard-coded, module-level 'send' function using 'fetch'. " + 
    "This must be refactored to allow dependency injection (e.g., via props or a context)."
  ).toBe(false);
});
