import { test, expect } from 'vitest';
import * as ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the executeTransformation function in transformation.ts does not
 * blindly call new Date() for its record creation, but rather accepts a parameter
 * (or uses a context) that allows date controllability.
 * 
 * Strategy: Analyze the AST of executeTransformation to ensure that if a Date is 
 * instantiated, it's not the only way to set the 'date' field in the transformation 
 * creation object.
 */
test('test_transformation_date_is_controllable', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  
  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  const source = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('transformation.ts', source, ts.ScriptTarget.Latest, true);

  let foundFunction = false;

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'executeTransformation') {
      foundFunction = true;
      
      // Check if it creates a 'transformation' object using 'new Date()'
      // The goal is to ensure it is NOT solely dependent on internal new Date()
      // We look for the object literal assignment: date: new Date()
      let usesHardcodedDate = false;

      function findDateAssignment(n: ts.Node) {
        if (ts.isPropertyAssignment(n) && n.name.getText() === 'date') {
          if (n.initializer.getText() === 'new Date()') {
            usesHardcodedDate = true;
          }
        }
        ts.forEachChild(n, findDateAssignment);
      }

      findDateAssignment(node);

      // FAIL if it still uses hardcoded new Date() as the primary setter.
      // If refactored to accept an optional 'date' parameter, the initializer
      // should ideally be `date || new Date()` or similar.
      expect(usesHardcodedDate, 'executeTransformation still hardcodes new Date() internally').toBe(false);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  
  if (!foundFunction) {
    throw new Error('OBSOLETE_VERIFIER: executeTransformation function not found');
  }
});
