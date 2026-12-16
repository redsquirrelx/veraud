import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification test for: Uncontrollable time dependency via hardcoded new Date()
 * 
 * The constraint requires that components like `executeTransformation` allow
 * testability of time-dependent logic (e.g., historical records). 
 * The current implementation uses a direct 'new Date()' call within a 
 * transaction block, which makes it impossible to inject a specific time 
 * during testing.
 * 
 * This test uses static analysis to ensure the presence of the hardcoded 
 * dependency. A compliant implementation should refactor this to accept 
 * an optional Date parameter or inject a clock provider.
 */

it('test_uncontrollable_time_dependency_via_hardcoded_new', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');

  // Verify file existence
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf8');

  // The oracle asserts that the transformation service contains the violating 
  // 'new Date()' call within the scope of database transaction logic.
  // A refactored (fixed) implementation would remove the direct constructor 
  // usage in favor of a parameter or provider.
  
  const violationPattern = /date:\s*new\s+Date\(\)/g;
  const matches = content.match(violationPattern);

  // We expect to find the hardcoded dependency.
  // If no matches are found, it implies the code has been refactored
  // or the pattern was changed, which is the desired fixed state.
  expect(matches, 'Violation found: The code must use a controllable date provider instead of direct new Date()').not.toBeNull();
  expect(matches?.length).toBeGreaterThan(0);
});
