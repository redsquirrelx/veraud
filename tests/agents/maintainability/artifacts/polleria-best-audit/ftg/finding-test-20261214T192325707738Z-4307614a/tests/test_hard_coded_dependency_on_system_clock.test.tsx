import { it, expect } from 'vitest';
import * as path from 'node:path';
import * as fs from 'node:fs';

/**
 * Verification test for: Hard-coded dependency on system clock.
 * 
 * The function 'getPresetRange' in 'app/accounting/reports/dashboard/components/dashboard-utils.ts'
 * uses 'new Date()' internally to determine the reference date for date ranges.
 * This makes the function non-deterministic and impossible to test against historical dates
 * without global mocking of the Date constructor.
 * 
 * A compliant implementation must accept an optional date (e.g., 'now: Date') as an argument,
 * defaulting to 'new Date()' only if the argument is omitted.
 */
it('test_hard_coded_dependency_on_system_clock', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const targetFilePath = path.join(
    repoRoot,
    'app/accounting/reports/dashboard/components/dashboard-utils.ts'
  );

  // Assert file existence to ensure we are testing the correct component
  expect(fs.existsSync(targetFilePath), `File not found at ${targetFilePath}`).toBe(true);

  const content = fs.readFileSync(targetFilePath, 'utf-8');

  // Regex to check the signature of getPresetRange.
  // We look for: export function getPresetRange(preset: ...) { ... }
  // A fix requires at least one extra parameter before the closing parenthesis of the arguments list.
  // The current violating signature is: 
  // getPresetRange(preset: "..." | "..." | ...): { ... }
  const getPresetRangeSignatureRegex = /export function getPresetRange\(\s*preset:\s*[^)]+\)\s*\{/;

  const matches = content.match(getPresetRangeSignatureRegex);
  
  // If the signature matches the regex above (no optional second parameter found), the test fails.
  // A refactored version adding `now?: Date` would not match this exact rigid signature pattern.
  expect(
    matches, 
    'Found hard-coded dependency on system clock: getPresetRange signature does not accept an optional date/clock parameter.'
  ).toBeNull();
});
