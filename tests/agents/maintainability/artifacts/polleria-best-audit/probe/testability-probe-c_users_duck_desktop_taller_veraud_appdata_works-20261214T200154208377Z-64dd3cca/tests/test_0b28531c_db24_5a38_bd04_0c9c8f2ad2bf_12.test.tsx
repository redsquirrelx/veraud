import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification for "Uncontrollable Date Logic".
 * 
 * The objective is to ensure that `todayIsoUtc` no longer relies on an internal
 * hardcoded `new Date()` call that cannot be overridden or mocked from outside.
 * 
 * Strategy:
 * Analyze the AST of `app/api/balance-sheet/route.ts` to verify that `todayIsoUtc`
 * is either removed, parameterizable, or refactored to use an injectable provider,
 * effectively eliminating the internal hardcoded instantiation.
 */
test('test_today_is_controllable', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceFile = ts.createSourceProgram(
    [filePath],
    { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
    ts.createCompilerHost({})
  ).getSourceFile(filePath)!;

  let todayIsoUtcNode: ts.FunctionDeclaration | undefined;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'todayIsoUtc') {
      todayIsoUtcNode = node;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (!todayIsoUtcNode) {
    // If the function is gone, we assume it was refactored away or moved.
    return;
  }

  // The condition fails if the function still contains `new Date()` inside its body 
  // without any arguments that would allow dependency injection (i.e. if it only 
  // instantiates a new global Date).
  const bodyText = todayIsoUtcNode.getText();
  
  // Checking for: new Date()
  // If the function signature still has 0 parameters AND uses 'new Date()', it's uncontrolled.
  const hasZeroParameters = todayIsoUtcNode.parameters.length === 0;
  const usesGlobalDate = bodyText.includes('new Date()');

  // If it's controlled (params exist) or no longer uses hardcoded global Date, PASS.
  // Otherwise, it is still the violating baseline.
  const isViolating = hasZeroParameters && usesGlobalDate;

  expect(isViolating, 'todayIsoUtc should not rely on an internal, un-injectable new Date() call').toBe(false);
});
