import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: bdf7c55c-947c-5536-9d43-e047e32a3184
 * Ensures that 'executeTransformation' and 'registerTransformation' are not 
 * hardcoded to use global 'new Date()' without parameter injection.
 * 
 * We parse the file AST to ensure that these functions accept an optional date 
 * parameter (or a clock object) that overrides the implicit global current time.
 */
test('test_time_seam_exists', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  const targets = ['executeTransformation', 'registerTransformation'];
  const violations: string[] = [];

  function checkFunction(node: ts.FunctionDeclaration) {
    const name = node.name?.getText();
    if (name && targets.includes(name)) {
      // Check if any parameter allows injecting a time value
      const hasDateParam = node.parameters.some(param => {
        const paramName = param.name.getText();
        return paramName.toLowerCase().includes('date') || paramName.toLowerCase().includes('clock');
      });

      if (!hasDateParam) {
        violations.push(name);
      }
    }
  }

  function traverse(node: ts.Node) {
    if (ts.isFunctionDeclaration(node)) {
      checkFunction(node);
    }
    ts.forEachChild(node, traverse);
  }

  traverse(sourceFile);

  // If violations exist, the functions lack a date parameter seam.
  // The oracle asserts that violations MUST BE EMPTY (PASS state).
  expect(violations, `Functions ${violations.join(', ')} lack injectable date parameters`).toHaveLength(0);
});
