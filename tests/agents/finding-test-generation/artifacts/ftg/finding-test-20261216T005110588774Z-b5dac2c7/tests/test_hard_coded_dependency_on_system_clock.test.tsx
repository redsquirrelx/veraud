import { it, expect } from 'vitest';
import * as path from 'node:path';
import * as fs from 'node:fs';

/**
 * Verification of 'Hard-coded dependency on system clock'.
 * 
 * The function 'getPresetRange' inside 'app/accounting/reports/dashboard/components/dashboard-utils.ts'
 * must not hard-code 'new Date()' internally, as it prevents testability of historical data.
 * 
 * A compliant implementation should:
 * 1. Accept an optional parameter (e.g., 'now' or a date object).
 * 2. Default to 'new Date()' only if the parameter is not provided.
 * 
 * We verify this by scanning the source file for the signature of 'getPresetRange' and
 * verifying that the signature does not include an optional date parameter.
 */

it('test_hard_coded_dependency_on_system_clock', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(
    repoRoot,
    'app/accounting/reports/dashboard/components/dashboard-utils.ts'
  );

  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found: ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // Regex to find the getPresetRange function definition and its parameters.
  // It matches the function name and the parameters list until the start of the body.
  // The goal is to detect if it accepts arguments beyond the 'preset' string.
  const functionMatch = content.match(
    /export function getPresetRange\(\s*preset:[^)]+\)\s*\{/
  );

  if (!functionMatch) {
    throw new Error('Could not find the function signature for getPresetRange in the target file.');
  }

  const signature = functionMatch[0];

  /**
   * ORACLE:
   * A compliant signature should look like:
   * getPresetRange(preset: ..., now: Date = new Date())
   * 
   * If the signature contains only the preset argument, it fails the controllability requirement.
   */
  const hasNowParameter = /now\s*:\s*Date\s*=/.test(signature) || /now\s*:\s*Date/.test(signature);

  expect(
    hasNowParameter,
    'getPresetRange does not accept a test-controlled date parameter (e.g., "now: Date"). ' +
    'The current signature is: ' + signature
  ).toBe(true);
});
