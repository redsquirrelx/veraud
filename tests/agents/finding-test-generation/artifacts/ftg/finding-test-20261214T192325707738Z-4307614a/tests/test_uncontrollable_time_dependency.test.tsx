import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { process } from 'node:process';

/**
 * Test: test_uncontrollable_time_dependency
 * 
 * Constraint: Components should allow the entries, states, and conditions needed 
 * for execution to be injected or varied by the test.
 * 
 * Finding: The component 'app/accounting/(records)/periods/page.tsx' creates a 
 * hard dependency on the ambient system clock by instantiating 'new Date()' 
 * directly within the component body. This prevents deterministic testing of 
 * fiscal periods.
 * 
 * Oracle: The test parses the component source code to ensure that 'new Date()'
 * is not invoked directly in the component's top-level or initialization scope,
 * as this signifies a lack of injection/controllability.
 */
it('test_uncontrollable_time_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const source = await readFile(filePath, 'utf-8');

  // We look for "const now = new Date();" or similar instantiation patterns 
  // that bind state to the ambient system clock at the component scope.
  // The presence of this pattern demonstrates lack of dependency injection.
  const hasAmbientTimeDependency = /const\s+now\s*=\s*new\s+Date\(\)/.test(source);

  // Assertion: The component MUST NOT instantiate 'new Date()' internally 
  // without a provided context or parameter, as this violates testability.
  expect(
    hasAmbientTimeDependency,
    'Component reads ambient clock via "new Date()" directly, violating testability'
  ).toBe(false);
});
